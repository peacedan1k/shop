import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { getTypeOrmConfig } from './config/typeorm.config.js';
import { CategoryModule } from './category/category.module.js';
import { OfferModule } from './offer/offer.module.js';
import { ProductModule } from './product/product.module.js';
import { DistrictModule } from './district/district.module.js';
import { BookingModule } from './booking/booking.module.js';
import { RedisModule } from './common/redis/redis.module.js';
import { OrderModule } from './order/order.module.js';
import { ScheduleModule } from '@nestjs/schedule';

@Module({
	imports: [
		ConfigModule.forRoot({
			isGlobal: true,
		}),
		ScheduleModule.forRoot(),
		TypeOrmModule.forRootAsync({
			imports: [ConfigModule],
			useFactory: getTypeOrmConfig,
			inject: [ConfigService],
		}),
		CategoryModule,
		OfferModule,
		ProductModule,
		DistrictModule,
		BookingModule,
		RedisModule,
		OrderModule,
	],
	controllers: [AppController],
	providers: [AppService],
})
export class AppModule {}
