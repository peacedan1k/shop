import { Controller, Post, HttpStatus, Body, HttpCode, Res, Req, Get } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { CreateDto } from './dto/create.user.dto.js';
import { LoginDto } from './dto/login.dto.js';
import type { Response, Request } from 'express';
import {
	ApiBadRequestResponse,
	ApiConflictResponse,
	ApiNotFoundResponse,
	ApiOkResponse,
	ApiOperation,
	ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { AuthResponse } from './dto/auth.dto.js';
import { Authorization } from './decorators/authorization.decorator.js';
import { AuthEntity } from './enitity/auth.entity.js';
import { Authorized } from './decorators/authorized.decorator.js';
import { Throttle } from '@nestjs/throttler';

@Controller('auth')
export class AuthController {
	constructor(private readonly authService: AuthService) {}

	@ApiOperation({
		summary: 'Создание аккаунта',
		description: 'Создает аккаунт для пользователя',
	})
	@ApiOkResponse({ type: AuthResponse })
	@ApiConflictResponse({
		description: 'Пользователь с такой почтой уже существует',
	})
	@ApiBadRequestResponse({
		description: 'Неккоректные входные данные',
	})
	@HttpCode(HttpStatus.OK)
	@Post('register')
	async register(@Res({ passthrough: true }) res: Response, @Body() dto: CreateDto) {
		return await this.authService.registerUser(res, dto);
	}

	@Throttle({ default: { limit: 5, ttl: 60000 } })
	@ApiOperation({
		summary: 'Вход в систему',
		description: 'Авторизует пользователя',
	})
	@ApiOkResponse({ type: AuthResponse })
	@ApiBadRequestResponse({
		description: 'Неккоректные входные данные',
	})
	@ApiNotFoundResponse({ description: 'Пользователь не найден' })
	@HttpCode(HttpStatus.OK)
	@Post('login')
	async login(@Res({ passthrough: true }) res: Response, @Body() dto: LoginDto) {
		return await this.authService.login(res, dto);
	}

	@Throttle({ default: { limit: 20, ttl: 60000 } }) // мягче
	@ApiOperation({
		summary: 'Обновление JWT-токенов',
		description: 'Обновляет JWT-токены',
	})
	@ApiOkResponse({ type: AuthResponse })
	@ApiUnauthorizedResponse({ description: 'Недействительный refresh-token' })
	@HttpCode(HttpStatus.OK)
	@Post('refresh')
	async refresh(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
		return await this.authService.refresh(req, res);
	}

	@ApiOperation({
		summary: 'Выход из системы',
	})
	@HttpCode(HttpStatus.OK)
	@Post('logout')
	async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
		return await this.authService.logout(req, res);
	}

	@Authorization()
	@Get('me')
	@HttpCode(HttpStatus.OK)
	async me(@Authorized() { id, name, createdAt }: AuthEntity) {
		return {
			id,
			name,
			createdAt,
		};
	}
}
