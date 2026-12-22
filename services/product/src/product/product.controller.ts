import {
	Controller,
	Get,
	Post,
	Body,
	Patch,
	Param,
	Delete,
	Query,
	ParseUUIDPipe,
	BadRequestException,
} from '@nestjs/common';
import { ProductService } from './product.service.js';
import { CreateProductDto } from './dto/create-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';
import { QueryFindProductDto } from './dto/query-product.dto.js';

const UUID_PIPE = new ParseUUIDPipe({
	exceptionFactory: () => new BadRequestException('Неверный формат ID. Ожидается валидный UUID.'),
});
@Controller('product')
export class ProductController {
	constructor(private readonly productService: ProductService) {}

	@Post()
	create(@Body() createProductDto: CreateProductDto) {
		return this.productService.create(createProductDto);
	}

	@Get()
	findAll(@Query() dto: QueryFindProductDto) {
		return this.productService.findAll(dto);
	}

	@Get(':id')
	findOne(@Param('id', UUID_PIPE) id: string) {
		return this.productService.findOne(id);
	}

	@Get(':productId/offers')
	findOffers(@Param('productId', UUID_PIPE) id: string) {
		return this.productService.findOffersForProduct(id);
	}

	@Patch(':id')
	update(@Param('id', UUID_PIPE) id: string, @Body() updateProductDto: UpdateProductDto) {
		return this.productService.update(id, updateProductDto);
	}

	@Delete(':id')
	remove(@Param('id', UUID_PIPE) id: string) {
		return this.productService.remove(id);
	}
}
