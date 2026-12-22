import { GoneException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateOrderDto } from './dto/create-order.dto.js';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Order } from './entities/order.entity.js';
import { BookingService } from '../booking/booking.service.js';
import { Offer } from '../offer/entities/offer.entity.js';
import { XmrToRub } from '../crypto/get-xmr-rub.rate.js';
import { minorToXmr } from '../crypto/minor-to-xmr.js';
import { randomUUID } from 'crypto';
import { Monero } from '../crypto/monero.js';
import { RedisService } from '../common/redis/redis.service.js';
import { get } from 'http';

@Injectable()
export class OrderService {
	constructor(
		@InjectRepository(Order)
		private readonly orderRepository: Repository<Order>,
		private readonly bookingService: BookingService,
		private readonly dataSource: DataSource,
		private readonly monero: Monero,
		private readonly xmrToRub: XmrToRub,
		private readonly redisService: RedisService,
	) {}

	async create(createOrderDto: CreateOrderDto, userId: string) {
		const orderId = randomUUID();
		// внешние вызовы — до транзакции
		const rateRubPerXmr = await this.xmrToRub.getXmrRubRate();
		const { address: paymentAddress, addressIndex } = await this.monero.createSubaddress(
			`order-${orderId}`,
		);

		const result = await this.dataSource.transaction(async (manager) => {
			const offer = await manager.findOne(Offer, {
				where: { id: createOrderDto.offerId },
				relations: { product: true },
			});
			if (!offer) {
				throw new NotFoundException('Оффер не найден');
			}

			const priceInRub = BigInt(offer.weight) * BigInt(offer.product.pricePerGram);
			const amountMinor = (priceInRub * 10n ** 12n) / rateRubPerXmr;

			const booking = await this.bookingService.createWithManager(manager, offer.id, userId);

			const order = manager.create(Order, {
				offerId: offer.id,
				bookingId: booking.id,
				userId,
				currency: createOrderDto.currency,
				network: createOrderDto.network ?? null,
				status: 'pending',
				expiresAt: booking.expiresAt,
				amountMinor: amountMinor.toString(),
				rate: rateRubPerXmr.toString(),
				paymentAddress: paymentAddress,
				addressIndex: addressIndex,
			});
			const saved = await manager.save(order);
			return saved;
		});
		await this.redisService.zADD('orders', result.id, result.expiresAt.getTime());
		return {
			orderId: result.id,
			amount: minorToXmr(BigInt(result.amountMinor)),
			currency: result.currency,
			paymentAddress: result.paymentAddress,
			expiresAt: result.expiresAt,
		};
	}
	async checkPayment(id: string) {
		const order = await this.orderRepository.findOne({
			where: {
				id,
			},
		});
		if (!order) {
			throw new NotFoundException('Заказа с указанным id не найдено');
		}
		if (order.status == 'expired') {
			throw new GoneException('Заказ который вы ищете просрочен');
		}

		const getFromWallet = await this.getFromWallet(order);
		if (getFromWallet.status == 'paid') {
			const result = await this.markPaid(order.id);
			return result;
		}
		return getFromWallet;
	}

	async getInfo(id: string, userId: string) {
		const offer = await this.orderRepository.find({
			where: {
				id,
				userId: userId,
				status: 'paid',
			},
			relations: {
				offer: true,
			},
		});
		return offer;
	}

	async setExpiredOrders(id: string) {
		const order = await this.orderRepository.findOne({ where: { id: id } });
		if (!order || order.status !== 'pending') return; // уже обработан
		const getFromWallet = await this.getFromWallet(order);
		if (getFromWallet.status == 'paid') {
			return await this.markPaid(id);
		}
		if (getFromWallet.status != 'paid') {
			return await this.dataSource.transaction(async (manager) => {
				const updated = await manager
					.createQueryBuilder()
					.update(Order)
					.set({ status: 'expired' })
					.where('id = :id AND status = :pending', { id: order.id, pending: 'pending' })
					.execute();
				if (updated.affected) {
					await manager
						.createQueryBuilder()
						.update(Offer)
						.set({ bookedId: null })
						.where('booked_id = :bookingId', { bookingId: order.bookingId })
						.execute();
				}
			});
		}
	}

	async markPaid(id: string) {
		const result = await this.orderRepository
			.createQueryBuilder()
			.update(Order)
			.set({ status: 'paid', paidAt: () => 'now()' })
			.where('id = :id', { id: id })
			.execute();

		return result;
	}

	async getFromWallet(order: Order) {
		const transfers = await this.monero.getTransfers(order.addressIndex);
		const amount = transfers.reduce((sum, t) => sum + BigInt(t.amount), 0n);
		const minConf = transfers.length ? Math.min(...transfers.map((t) => t.confirmations)) : 0;
		const expected = BigInt(order.amountMinor);

		if (amount >= expected && minConf >= 10) {
			return { status: 'paid' };
		}
		if (amount > 0 && amount < expected && order.expiresAt.getTime() < Date.now()) {
			return { status: 'underpaid_expired' };
		}

		if (amount > 0 && amount < expected) {
			return { status: 'underpaid', received: amount.toString() };
		}
		return { status: 'pending', received: amount.toString() };
	}
}
