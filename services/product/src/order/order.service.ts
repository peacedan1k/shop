import { Injectable, NotFoundException} from '@nestjs/common';
import { CreateOrderDto } from './dto/create-order.dto.js';
import { UpdateOrderDto } from './dto/update-order.dto.js';
import { InjectRepository} from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Order } from './entities/order.entity.js';
import { BookingService } from '../booking/booking.service.js';
import { Offer } from '../offer/entities/offer.entity.js';
import { ConfigService } from '@nestjs/config';
import { XmrToRub } from '../crypto/get-xmr-rub.rate.js';
import { minorToXmr } from '../crypto/minor-to-xmr.js';
import { GetSubaddressMonero } from '../crypto/get-subbadress-monero.js';
import { randomUUID } from 'crypto';

@Injectable()
export class OrderService {
  constructor(
      @InjectRepository(Order)
      private readonly orderRepository: Repository<Order>,
      private readonly bookingService: BookingService,
      private readonly dataSource: DataSource,
      private readonly monero: GetSubaddressMonero,
      private readonly xmrToRub: XmrToRub,
    ) {}

 async create(createOrderDto: CreateOrderDto, userId: string) {
    const orderId = randomUUID();
    // внешние вызовы — до транзакции
    const rateRubPerXmr = await this.xmrToRub.getXmrRubRate();
    const { address: paymentAddress, addressIndex } =
        await this.monero.createSubaddress(`order-${orderId}`);

    return this.dataSource.transaction(async (manager) => {
        const offer = await manager.findOne(Offer, {
            where: { id: createOrderDto.offerId },
            relations: { product: true },
        });
        if (!offer) {
            throw new NotFoundException('Оффер не найден');
        }

        const priceInRub = BigInt(offer.weight) * BigInt(offer.product.pricePerGram);
        const amountMinor = (priceInRub * 10n ** 12n) / rateRubPerXmr;

        const booking = await this.bookingService.createWithManager(
            manager,
            offer.id,
            userId,
        );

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

        return {
            orderId: saved.id,
            amount: minorToXmr(amountMinor),
            currency: saved.currency,
            paymentAddress: saved.paymentAddress,
            expiresAt: saved.expiresAt,
        };
    });
}

  findAll() {
    return `This action returns all order`;
  }

  findOne(id: number) {
    return `This action returns a #${id} order`;
  }

  update(id: number, updateOrderDto: UpdateOrderDto) {
    return `This action updates a #${id} order`;
  }

  remove(id: number) {
    return `This action removes a #${id} order`;
  }
}
