import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, QueryFailedError} from 'typeorm';
import { Product } from './entities/product.entity.js';
import { QueryFindProductDto } from './dto/query-product.dto.js';
import { ConflictException } from '@nestjs/common';
import { Offer } from '../offer/entities/offer.entity.js';
import { PublicOfferDto } from './dto/response-offer.dto.js';
import { plainToInstance } from 'class-transformer';
import { RedisService } from '../common/redis/redis.service.js';


@Injectable()
export class ProductService {
	constructor(
		@InjectRepository(Product)
		private readonly productRepository: Repository<Product>,
		@InjectRepository(Offer)
		private readonly offerRepository: Repository<Offer>,
		private readonly redisService: RedisService,
	) {}
	async create(createProductDto: CreateProductDto) {
		const product = await this.productRepository.create(createProductDto);
		return await this.persist(product);
	}
	async findAll(dto: QueryFindProductDto) {
	const keyForRedis = `products:${dto.slug ?? ''}:${dto.sortByPrice ?? ''}:${dto.sortByDate ?? ''}:${dto.price ?? ''}:${dto.greater ?? ''}`;
    const qb = this.productRepository
        .createQueryBuilder('product')
        .innerJoin('product.category', 'category');
        // .where(
        //     `EXISTS (
        //         SELECT 1 FROM offer o
        //         WHERE o.product_id = product.id
        //     )`,
        // );

    if (dto.slug) {
        qb.andWhere('category.slug = :slug', { slug: dto.slug });
    }

    if (dto.sortByPrice) {
        qb.orderBy('product.pricePerGram', dto.sortByPrice);
    }

    if (dto.sortByDate) {
        qb.addOrderBy('product.createdAt', dto.sortByDate);
    }
	
	if(dto.price){
		if(dto.greater){
		qb.andWhere('product.pricePerGram >= :price', { price: dto.price });
		}else if(!dto.greater){
			qb.andWhere('product.pricePerGram <= :price', { price: dto.price });
		}
	}

	const products = await this.redisService.get(keyForRedis)
	if (products){
		return JSON.parse(products);
	}
	const productsFromPostgres = await  qb.getMany();
	await this.redisService.set(keyForRedis, JSON.stringify(productsFromPostgres))
    return productsFromPostgres;
}

	async findOne(id: string) {
		const product = await this.productRepository.findOne({
			where:{
				id:id
			}
		})
		if(!product){
			throw new NotFoundException(`Продукт с id: ${id} не найден.`)
		}
		return product;
	}
	async findOffersForProduct(productId: string) {
		const offers = this.offerRepository
        .createQueryBuilder('offer')
        .distinctOn(['offer.district_id', 'offer.weight'])
        .where('offer.product_id = :productId', { productId })
		.andWhere('offer.booked_id IS NULL')
        .orderBy('offer.district_id', 'ASC')
        .addOrderBy('offer.weight', 'ASC')
        .addOrderBy('offer.created_at', 'ASC')
        .getMany(); 
    return  plainToInstance(PublicOfferDto, offers, {
        excludeExtraneousValues: true,
    })
    }

	async update(id: string, updateProductDto: UpdateProductDto) {
		const product = await this.productRepository.findOne({
			where:{
				id: id
			}
		})
		if(!product){
			throw new NotFoundException(`Продукт с id: ${id} не найден.`)
		}
		Object.assign(product, updateProductDto)
		return await this.persist(product)
	}

	async remove(id: string) {
		try {
			const result = await this.productRepository.delete(id);
			if (!result.affected) {
				throw new NotFoundException(`Категории с id: ${id} не найдено.`);
			}
			return result;
		} catch (error) {
			if (this.isPgError(error, '23503')) {
				throw new ConflictException('Нельзя удалить категорию, в ней есть offers');
			}
			throw error;
		}
	}

	private async persist(product: Product) {
			try {
				return await this.productRepository.save(product);
			} catch (error) {
				if (this.isPgError(error, '23505')) {
					throw new ConflictException('Категория с таким названием, описанием, или изображением уже существует');
				}
				if(this.isPgError(error, '23503')){
					throw new ConflictException(`Указанной категории не существует`);
				}
				throw error;
			}
		}
	
		private isPgError(error: unknown, code: string): boolean {
			return (
				error instanceof QueryFailedError &&
				(error as QueryFailedError & { code?: string }).code === code
			);
		}
}