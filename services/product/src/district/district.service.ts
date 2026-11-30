import { Injectable, ConflictException, NotFoundException} from '@nestjs/common';
import { CreateDistrictDto } from './dto/create-district.dto.js';
import { UpdateDistrictDto } from './dto/update-district.dto.js';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, QueryFailedError} from 'typeorm';
import { District } from './entities/district.entity.js';
import { makeSlug } from '../common/utils/slug.util.js';

@Injectable()
export class DistrictService {
	constructor(
		@InjectRepository(District)
		private readonly districtRepository: Repository<District>
	){

	}

	async create(createDistrictDto: CreateDistrictDto) {
		const slug = makeSlug(createDistrictDto.name)

		const districts = this.districtRepository.create({
			...createDistrictDto,
			slug
		})
		return this.persist(districts)
	}

	async findAll() {
		const district = await this.districtRepository.find();
		
		return district
	}

	async findOne(id: string) {
		const district = await this.districtRepository.findOne({
			where:{
				id:id
			}
		})
		if(!district){
			throw new NotFoundException(`Района с этим id: ${id} не найдено`)
		}
		return district;
	}

	async update(id: string, dto: UpdateDistrictDto) {
    const district = await this.findOne(id);

    Object.assign(district, dto);

    if (dto.name) {
        district.slug = makeSlug(dto.name);
    }

    return this.persist(district);
}

	async remove(id: string) {
		try {
			const result = await this.districtRepository.delete(id);
			if (!result.affected) {
				throw new NotFoundException(`Района с id: ${id} не найдено.`);
			}
			return result;
		} catch (error) {
			if (this.isPgError(error, '23503')) {
				throw new ConflictException('Нельзя удалить район, в нем есть предложения');
			}
			throw error;
		}
	}

	private async persist(district: District) {
				try {
					return await this.districtRepository.save(district);
				} catch (error) {
					if (this.isPgError(error, '23505')) {
						throw new ConflictException('Район с таким slug уже существует');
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
