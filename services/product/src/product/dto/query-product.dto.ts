import { IsEnum, IsOptional, IsString } from 'class-validator';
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

}
