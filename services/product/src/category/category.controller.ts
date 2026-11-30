import {
	Controller,
	Get,
	Post,
	Body,
	Patch,
	Param,
	Delete,
	ParseUUIDPipe,
	BadRequestException,
} from '@nestjs/common';
import { CategoryService } from './category.service.js';
import { CreateCategoryDto } from './dto/create-category.dto.js';
import { UpdateCategoryDto } from './dto/update-category.dto.js';
const UUID_PIPE = new ParseUUIDPipe({
	exceptionFactory: () => new BadRequestException('Неверный формат ID. Ожидается валидный UUID.'),
});
@Controller('category')
export class CategoryController {
	constructor(private readonly categoryService: CategoryService) {}

	@Post()
	create(@Body() createCategoryDto: CreateCategoryDto) {
		return this.categoryService.create(createCategoryDto);
	}

	@Get()
	findAll() {
		return this.categoryService.findAll();
	}

	@Get(':id')
	findOne(@Param('id', UUID_PIPE) id: string) {
		return this.categoryService.findOne(id);
	}

	@Patch(':id')
	update(@Param('id', UUID_PIPE) id: string, @Body() updateCategoryDto: UpdateCategoryDto) {
		return this.categoryService.update(id, updateCategoryDto);
	}

	@Delete(':id')
	remove(@Param('id', UUID_PIPE) id: string) {
		return this.categoryService.remove(id);
	}
}
