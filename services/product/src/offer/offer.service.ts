import { ConflictException, Injectable, NotFoundException, BadRequestException} from '@nestjs/common';
import { CreateOfferDto } from './dto/create-offer.dto.js';
import { UpdateOfferDto } from './dto/update-offer.dto.js';
import { InjectRepository } from '@nestjs/typeorm';
import { Offer } from './entities/offer.entity.js';
import { Repository } from 'typeorm';
import { RedisService } from '../common/redis/redis.service.js';
import { QueryFindOffersDto } from './dto/query-offer.dto.js';


@Injectable()
export class OfferService {
	constructor(
		@InjectRepository(Offer)
		private offerRepository:Repository<Offer>, 
		private readonly redisService: RedisService,
	){

	}
	async create(createOfferDto: CreateOfferDto) {
		const removed = await this.redisService.zREM('pending_uploads', createOfferDto.imageLink);
		if (removed === 0) {
    		throw new BadRequestException('Изображение не найдено или срок загрузки истёк');
		}
		const offer = this.offerRepository.create(createOfferDto)
		return await this.offerRepository.save(offer)
	}

	async findAll(dto: QueryFindOffersDto) {
    const qb = this.offerRepository
        .createQueryBuilder('offer');

    if (dto.districtId) {
        qb.andWhere(
            'offer.district_id = :districtId',
            { districtId: dto.districtId }
        );
    }

    if (dto.productId) {
        qb.andWhere(
            'offer.product_id = :productId',
            { productId: dto.productId }
        );
    }

    if (dto.weight) {
        qb.andWhere(
            'offer.weight = :weight',
            { weight: dto.weight }
        );
    }

    if (dto.sortByPrice) {
        qb.addOrderBy('offer.price', dto.sortByPrice);
    }

    if (dto.sortByDate) {
        qb.addOrderBy('offer.created_at', dto.sortByDate);
    }

    return qb.getMany();
}

	async findOne(id: string) {
		const offer = await this.offerRepository.findOne({
			where:{
				id:id
			}
		});
		if(!offer){
			throw new NotFoundException(`Товара с этим id: ${id} не найдено`)
		}
		return offer;
	}

	async update(id: string, updateOfferDto: UpdateOfferDto) {
		const offer = await this.offerRepository.findOne({
			where:{
				id:id
			}
		})
		if(!offer){
			throw new NotFoundException(`Offer с id: ${id} не найден.`)
		}
		Object.assign(offer, updateOfferDto)
		return await this.offerRepository.save(offer)
	}

	async remove(id: string) {
		try{
			const result = await this.offerRepository.delete(id)
			if (!result.affected) {
				throw new NotFoundException(`Товара с id: ${id} не найдено.`);
			}
			return result;
		}catch (error) {
			return error;
		}
		
	}
}
