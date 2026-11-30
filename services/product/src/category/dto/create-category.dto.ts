import { IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

export class CreateCategoryDto {
	@IsNotEmpty({ message: 'Название категории не может быть пустым' })
	@IsString()
	@MinLength(5)
	@MaxLength(30)
	name: string;
}
