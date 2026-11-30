import {
    IsArray,
    IsInt,
    IsNotEmpty,
    IsOptional,
    IsString,
    IsUUID,
    MaxLength,
    Min,
    ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { CreateOfferDto } from '../../offer/dto/create-offer.dto.js';

export class CreateProductDto {
    @IsString()
    @IsNotEmpty()
    @MaxLength(50)
    name: string;

    @IsString()
    @IsNotEmpty()
    @MaxLength(255)
    description: string;

    @IsInt()
    @Min(1)
    pricePerGram: number;

    @IsUUID()
    categoryId: string;

    @IsOptional()
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => CreateOfferDto)
    offers?: CreateOfferDto[];
}
