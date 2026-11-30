import { Module } from '@nestjs/common';
import { ProductService } from './product.service.js';
import { ProductController } from './product.controller.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Product } from './entities/product.entity.js';
import { Category } from '../category/entities/category.entity.js';
import { Offer } from '../offer/entities/offer.entity.js';

@Module({
	imports: [TypeOrmModule.forFeature([Product, Category, Offer])],
	controllers: [ProductController],
	providers: [ProductService],
})
export class ProductModule {}
