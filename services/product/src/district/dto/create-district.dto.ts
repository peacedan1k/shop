import {IsString, IsNotEmpty, Length} from 'class-validator'
export class CreateDistrictDto {
        @IsString()
        @IsNotEmpty()
        @Length(5, 20)
        name: string;
    
        @IsString()
        @IsNotEmpty()
        aboutDistrict: string;
}
