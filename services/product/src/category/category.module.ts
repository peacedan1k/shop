import { Module } from '@nestjs/common';
import { CategoryService } from './category.service.js';
import { CategoryController } from './category.controller.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Category } from './entities/category.entity.js';
import { Product } from '../product/entities/product.entity.js';

@Module({
	imports: [TypeOrmModule.forFeature([Category, Product])],
	controllers: [CategoryController],
	providers: [CategoryService],
})
export class CategoryModule {}
