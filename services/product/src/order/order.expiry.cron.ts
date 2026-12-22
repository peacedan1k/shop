import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { Order } from './entities/order.entity.js';
import { BookingService } from '../booking/booking.service.js';
import { Repository } from 'typeorm';
import { RedisService } from '../common/redis/redis.service.js';
import { InjectRepository } from '@nestjs/typeorm';
import { OrderService } from './order.service.js';

@Injectable()
export class OrderSchedulerService {
	private readonly logger = new Logger(OrderSchedulerService.name);
	constructor(
		@InjectRepository(Order)
		private readonly orderRepository: Repository<Order>,
		private readonly bookingService: BookingService,
		private readonly redisService: RedisService,
		private readonly orderService: OrderService,
	) {}

	@Cron(CronExpression.EVERY_10_SECONDS)
	async handleDailyTask() {
		const expired_orders = await this.redisService.zRANGE('orders');

		for (const orderId of expired_orders) {
			try {
				await this.processExpiredOrder(orderId);
				await this.redisService.zREM('orders', orderId);
			} catch (err) {
				this.logger.error(`Ошибка обработки заказа ${orderId}`, err as Error);
			}
		}
	}
	async processExpiredOrder(id: string) {
		await this.orderService.setExpiredOrders(id);
	}
}
