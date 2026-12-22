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
import { DistrictService } from './district.service.js';
import { CreateDistrictDto } from './dto/create-district.dto.js';
import { UpdateDistrictDto } from './dto/update-district.dto.js';

const UUID_PIPE = new ParseUUIDPipe({
	exceptionFactory: () => new BadRequestException('Неверный формат ID. Ожидается валидный UUID.'),
});

@Controller('district')
export class DistrictController {
	constructor(private readonly districtService: DistrictService) {}

	@Post()
	create(@Body() createDistrictDto: CreateDistrictDto) {
		return this.districtService.create(createDistrictDto);
	}

	@Get()
	findAll() {
		return this.districtService.findAll();
	}

	@Get(':id')
	findOne(@Param('id', UUID_PIPE) id: string) {
		return this.districtService.findOne(id);
	}

	@Patch(':id')
	update(@Param('id', UUID_PIPE) id: string, @Body() updateDistrictDto: UpdateDistrictDto) {
		return this.districtService.update(id, updateDistrictDto);
	}

	@Delete(':id')
	remove(@Param('id', UUID_PIPE) id: string) {
		return this.districtService.remove(id);
	}
}
