import { Controller, Get, Post, Body, Patch, Param, Delete , Query} from '@nestjs/common';
import { OfferService } from './offer.service.js';
import { CreateOfferDto } from './dto/create-offer.dto.js';
import { UpdateOfferDto } from './dto/update-offer.dto.js';
import { QueryFindOffersDto } from './dto/query-offer.dto.js';

@Controller('offer')
export class OfferController {
	constructor(private readonly offerService: OfferService) {}

	@Post()
	create(@Body() createOfferDto: CreateOfferDto) {
		return this.offerService.create(createOfferDto);
	}

	@Get()
	findAll(@Query() dto: QueryFindOffersDto) {
		return this.offerService.findAll(dto);
	}

	@Get(':id')
	findOne(@Param('id') id: string) {
		return this.offerService.findOne(id);
	}

	@Patch(':id')
	update(@Param('id') id: string, @Body() updateOfferDto: UpdateOfferDto) {
		return this.offerService.update(id, updateOfferDto);
	}

	@Delete(':id')
	remove(@Param('id') id: string) {
		return this.offerService.remove(id);
	}
}
