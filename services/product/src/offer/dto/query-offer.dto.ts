import { IsEnum, IsNumber, IsOptional, IsString, IsUUID } from 'class-validator';
export enum SortOrder {
    ASC = 'ASC',
    DESC = 'DESC',
}

export class QueryFindOffersDto {
    @IsOptional()
    @IsUUID()
    productId?: string;

    @IsOptional()
    @IsEnum(SortOrder)
    sortByPrice?: SortOrder;

    @IsOptional()
    @IsEnum(SortOrder)
    sortByDate?: SortOrder;

    @IsOptional()
    @IsUUID()
    districtId?: string;
    
    @IsOptional()
    @IsNumber()
    weight: number;
}