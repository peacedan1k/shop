import { Expose } from 'class-transformer';

export class PublicOfferDto {
    @Expose() id: string;
    @Expose() productId: string;
    @Expose() districtId: string;
    @Expose() weight: number;
    @Expose() createdAt: Date;
}