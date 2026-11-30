import { IsNotEmpty, IsEmail, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class LoginDto {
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
}
