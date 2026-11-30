import { IsLatLong, IsNotEmpty, IsNumber, IsUrl, IsUUID } from "class-validator";
import { IsImageKey } from "../../common/decorators/is-image-key.decorator.js";

export class CreateOfferDto {
    @IsUUID()
	productId: string;

    @IsUUID()
	districtId: string;

    @IsLatLong()
	coordinates: string;

    @IsImageKey()
	imageLink: string;

    @IsNumber()
	weight: number;

    @IsUUID()
	createdBy: string;
}

