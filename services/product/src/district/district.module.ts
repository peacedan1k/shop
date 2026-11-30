import { Module } from '@nestjs/common';
import { DistrictService } from './district.service.js';
import { DistrictController } from './district.controller.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Offer } from '../offer/entities/offer.entity.js';
import { District } from './entities/district.entity.js';

@Module({
	imports: [TypeOrmModule.forFeature([District, Offer])],
	controllers: [DistrictController],
	providers: [DistrictService],
})
export class DistrictModule {}
