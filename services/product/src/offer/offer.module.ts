import { Module } from '@nestjs/common';
import { OfferService } from './offer.service.js';
import { OfferController } from './offer.controller.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Offer } from './entities/offer.entity.js';
import { District } from '../district/entities/district.entity.js';
import { Booking } from '../booking/entities/booking.entity.js';

@Module({
	imports: [TypeOrmModule.forFeature([Offer, District, Booking])],
	controllers: [OfferController],
	providers: [OfferService],
})
export class OfferModule {}
