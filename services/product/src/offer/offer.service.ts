import { ConflictException, Injectable, NotFoundException, BadRequestException} from '@nestjs/common';
import { CreateOfferDto } from './dto/create-offer.dto.js';
import { UpdateOfferDto } from './dto/update-offer.dto.js';
import { InjectRepository } from '@nestjs/typeorm';
import { Offer } from './entities/offer.entity.js';
import { Repository } from 'typeorm';
import { RedisService } from '../common/redis/redis.service.js';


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

	findAll() {
		return `This action returns all offer`;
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

	update(id: string, updateOfferDto: UpdateOfferDto) {
		return `This action updates a #${id} offer`;
	}

	remove(id: string) {
		return `This action removes a #${id} offer`;
	}
}
