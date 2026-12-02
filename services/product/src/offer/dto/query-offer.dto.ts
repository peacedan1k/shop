import { IsEnum, IsOptional, IsString, IsUUID } from 'class-validator';
export enum SortOrder {
    ASC = 'ASC',
    DESC = 'DESC',
}

export class QueryFindOffersDto {
    @IsOptional()
    @IsUUID()
    produtctId?: string;

    @IsOptional()
    @IsEnum(SortOrder)
    sortByPrice?: SortOrder;

    @IsOptional()
    @IsEnum(SortOrder)
    sortByDate?: SortOrder;

    @IsOptional()
    @IsUUID()
    districtId: string;
    
}