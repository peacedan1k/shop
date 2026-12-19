import { Injectable, NotFoundException} from '@nestjs/common';
import { CreateOrderDto } from './dto/create-order.dto.js';
import { UpdateOrderDto } from './dto/update-order.dto.js';
import { InjectRepository} from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Order } from './entities/order.entity.js';
import { BookingService } from '../booking/booking.service.js';
import { Offer } from '../offer/entities/offer.entity.js';
import { XmrToRub } from '../crypto/get-xmr-rub.rate.js';
import { minorToXmr } from '../crypto/minor-to-xmr.js';
import { GetSubaddressMonero } from '../crypto/get-subbadress-monero.js';
import { randomUUID } from 'crypto';
import { GetTransfersMonero } from '../crypto/get-transfers-monero.js';

@Injectable()
export class OrderService {
  constructor(
      @InjectRepository(Order)
      private readonly orderRepository: Repository<Order>,
      private readonly bookingService: BookingService,
      private readonly dataSource: DataSource,
      private readonly getSubbAddress: GetSubaddressMonero,
      private readonly amountAndConfirmations: GetTransfersMonero,
      private readonly xmrToRub: XmrToRub,
    ) {}

 async create(createOrderDto: CreateOrderDto, userId: string) {
    const orderId = randomUUID();
    // внешние вызовы — до транзакции
    const rateRubPerXmr = await this.xmrToRub.getXmrRubRate();
    const { address: paymentAddress, addressIndex } =
        await this.getSubbAddress.createSubaddress(`order-${orderId}`);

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
  async checkPayment(id:string){
    const order = await this.orderRepository.findOne({
      where:{
        id
      }
    })
    if(!order){
      throw new NotFoundException("Заказа с указанным id не найдено")
    }
    const transfers = await this.amountAndConfirmations.getTransfers(order.addressIndex)
    const amount = transfers.reduce((sum, t)=>sum+BigInt(t.amount), 0n);
    const minConf = transfers.length
    ? Math.min(...transfers.map((t) => t.confirmations))
    : 0;
    const expected = BigInt(order.amountMinor);
    if(amount >= expected && minConf >=10){
      const result = await this.orderRepository
      .createQueryBuilder()
      .update(Order)  
      .set({ status: 'paid', paidAt: () => 'now()' })
      .where("id = :id", { id: order.id })
      .execute()
      return { status: result.affected ? 'paid' : 'pending' };
    }
    if(amount > 0  && amount<expected){
      return { status: 'underpaid', received: amount.toString()}
    }
    return {status:'pending', received: amount.toString()}

  }

  findAll() {
    return `This action returns all order`;
  }

  async getInfo(id: string, userId: string){
    const offer = await this.orderRepository.find({
      where:{
        id,
        userId: userId,
        status: "paid"
      }, relations:{
        offer:true
      }
    })
    return offer;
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
