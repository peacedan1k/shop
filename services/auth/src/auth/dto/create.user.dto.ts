import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsEmail, IsString } from 'class-validator';

export class CreateDto {
	@ApiProperty({
		description: 'Почтовый адрес',
		example: 'example@example.com',
		minLength: 6,
		maxLength: 128,
	})
	@IsNotEmpty()
	@IsEmail()
	email: string;

	@ApiProperty({
		description: 'Пароль от аккаунта',
		example: '123456',
		minLength: 6,
		maxLength: 128,
	})
	@IsNotEmpty()
	@IsString()
	password: string;

	@ApiProperty({
		description: 'Отображаемое имя',
		example: 'John Doe',
		minLength: 5,
		maxLength: 50,
	})
	@IsNotEmpty()
	@IsString()
	name: string;
}
