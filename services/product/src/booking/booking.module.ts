import { Module } from '@nestjs/common';
import { BookingService } from './booking.service.js';
import { BookingController } from './booking.controller.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Booking } from './entities/booking.entity.js';
import { Offer } from '../offer/entities/offer.entity.js';
import { XmrToRub } from '../crypto/get-xmr-rub.rate.js';

@Module({
	imports: [TypeOrmModule.forFeature([Booking, Offer])],
	controllers: [BookingController],
	providers: [BookingService, XmrToRub],
	exports: [BookingService],
})
export class BookingModule {}
