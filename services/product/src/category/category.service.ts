import {
	BadRequestException,
	ConflictException,
	Injectable,
	NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, Repository } from 'typeorm';
import { CreateCategoryDto } from './dto/create-category.dto.js';
import { UpdateCategoryDto } from './dto/update-category.dto.js';
import { Category } from './entities/category.entity.js';
import { makeSlug } from '../common/utils/slug.util.js';

@Injectable()
export class CategoryService {
	constructor(
		@InjectRepository(Category)
		private readonly categoryRepository: Repository<Category>,
	) {}

	async create(dto: CreateCategoryDto) {
		const category = this.categoryRepository.create({
			...dto,
			slug: makeSlug(dto.name),
		});
		return this.persist(category);
	}

	async findAll() {
		return this.categoryRepository.find();
	}

	async findOne(id: string) {
		const category = await this.categoryRepository.findOneBy({ id });
		if (!category) {
			throw new NotFoundException(`Категории с id: ${id} не найдено.`);
		}
		return category;
	}

	async update(id: string, dto: UpdateCategoryDto) {
		const category = await this.findOne(id);

		Object.assign(category, dto);
		if (dto.name) {
			category.slug = makeSlug(dto.name);
		}

		return this.persist(category);
	}

	async remove(id: string) {
		try {
			const result = await this.categoryRepository.delete(id);
			if (!result.affected) {
				throw new NotFoundException(`Категории с id: ${id} не найдено.`);
			}
			return result;
		} catch (error) {
			if (this.isPgError(error, '23503')) {
				throw new ConflictException('Нельзя удалить категорию, в ней есть товары');
			}
			throw error;
		}
	}


	private async persist(category: Category) {
		try {
			return await this.categoryRepository.save(category);
		} catch (error) {
			if (this.isPgError(error, '23505')) {
				throw new ConflictException('Категория с таким названием или slug уже существует');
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
