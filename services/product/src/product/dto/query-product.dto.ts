import { IsBoolean, IsEnum, IsNumber, IsOptional, IsString, ValidateIf } from 'class-validator';
export enum SortOrder {
	ASC = 'ASC',
	DESC = 'DESC',
}

export class QueryFindProductDto {
	@IsOptional()
	@IsString()
	slug?: string;

	@IsOptional()
	@IsEnum(SortOrder)
	sortByPrice?: SortOrder;

	@IsOptional()
	@IsEnum(SortOrder)
	sortByDate?: SortOrder;

	@IsOptional()
	@IsNumber()
	price?: number;
	
	@ValidateIf((o) => o.price !== undefined)
	@IsBoolean()
	greater?: boolean;
}
