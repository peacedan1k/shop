import { Module } from '@nestjs/common';
import { OrderService } from './order.service.js';
import { OrderController } from './order.controller.js';
import { Order } from './entities/order.entity.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BookingModule } from '../booking/booking.module.js';
import { XmrToRub } from '../crypto/get-xmr-rub.rate.js';
import { OrderSchedulerService } from './order.expiry.cron.js';
import { Monero } from '../crypto/monero.js';

@Module({
	imports: [TypeOrmModule.forFeature([Order]), BookingModule],
	controllers: [OrderController],
	providers: [OrderSchedulerService, OrderService, XmrToRub, Monero],
})
export class OrderModule {}
