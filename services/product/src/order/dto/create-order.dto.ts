import { IsIn, IsOptional, IsUUID } from 'class-validator';

export class CreateOrderDto {
    @IsUUID()
    offerId: string;

    @IsIn(['XMR', 'BTC', 'USDT'])
    currency: string;

    @IsOptional()
    @IsIn(['tron', 'ethereum'])
    network?: string;
}
