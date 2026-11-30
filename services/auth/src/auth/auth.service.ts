import {
	ConflictException,
	Injectable,
	NotFoundException,
	UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { CreateDto } from './dto/create.user.dto.js';
import { AuthEntity } from './enitity/auth.entity.js';
import { ConfigService } from '@nestjs/config';
import { Repository } from 'typeorm';
import argon2 from 'argon2';
import { JwtPayload } from './interfaces/jwt.interface.js';
import { isDev } from '../utils/is-dev.util.js';
import type { Response, Request } from 'express';
import { JwtService } from '@nestjs/jwt';
import { LoginDto } from './dto/login.dto.js';
import { RedisService } from '../common/services/redis/redis.service.js';
import { v4 } from 'uuid';

@Injectable()
export class AuthService {
	private readonly JWT_ACCESS_TOKEN_TTL: string;
	private readonly COOKIE_DOMAIN: string;
	private readonly JWT_SECRET_ACCESS: string;
	private readonly JWT_SECRET_REFRESH: string;
	private readonly REFRESH_TTL_SEC = 60 * 60 * 24 * 7;

	constructor(
		@InjectRepository(AuthEntity)
		private readonly userRepository: Repository<AuthEntity>,
		private readonly configService: ConfigService,
		private readonly jwtService: JwtService,
		private readonly redisService: RedisService,
	) {
		this.JWT_ACCESS_TOKEN_TTL = configService.getOrThrow<string>('JWT_ACCESS_TOKEN_TTL');
		this.COOKIE_DOMAIN = configService.getOrThrow<string>('COOKIE_DOMAIN');
		this.JWT_SECRET_ACCESS = configService.getOrThrow<string>('JWT_SECRET_ACCESS');
		this.JWT_SECRET_REFRESH = configService.getOrThrow<string>('JWT_SECRET');
	}
	async registerUser(res: Response, dto: CreateDto) {
		const existingUser = await this.userRepository.findOne({
			where: {
				email: dto.email,
			},
		});
		if (existingUser) {
			throw new ConflictException('Пользователь с такой почтой уже зарегистрирован!');
		}
		const hashPass = await argon2.hash(dto.password);

		const user = await this.userRepository.create({
			...dto,
			password: hashPass,
		});

		await this.userRepository.save(user);

		return this.auth(res, user.id);
	}

	async login(res: Response, dto: LoginDto) {
		const user = await this.userRepository.findOne({
			where: {
				email: dto.email,
			},
			select: {
				id: true,
				password: true,
			},
		});

		if (!user) {
			throw new UnauthorizedException('Неверный логин или пароль!');
		}

		const isValidPassword = await argon2.verify(user.password, dto.password);

		if (!isValidPassword) {
			throw new UnauthorizedException('Неверный логин или пароль!');
		}

		return await this.auth(res, user.id);
	}

	async refresh(req: Request, res: Response) {
		const refreshToken = req.cookies['refreshToken'];
		if (!refreshToken) {
			throw new UnauthorizedException('Wrong refresh token');
		}
		let payload: JwtPayload;
		try {
			payload = await this.jwtService.verifyAsync(refreshToken, {
				secret: this.JWT_SECRET_REFRESH,
			});
		} catch {
			throw new UnauthorizedException('Токен просрочен');
		}
		if (payload.type !== 'refresh') {
			throw new UnauthorizedException('Wrong token type');
		}

		const user = await this.userRepository.findOne({
			where: { id: payload.id },
			select: { id: true, tokenVersion: true },
		});
		if (!user || user.tokenVersion !== payload.version) {
			throw new UnauthorizedException('Token version expired or invalid');
		}
		const deleted = await this.redisService.del(`jwt:jti:${payload.jti}`);
		if (deleted === 0) {
			await this.revokeAllSessions(payload.id);
			throw new UnauthorizedException('Refresh token already used');
		}
		return await this.auth(res, user.id);
	}
	async logout(req: Request, res: Response) {
		const token = req.cookies['refreshToken'];
		if (token) {
			try {
				const p = await this.jwtService.verifyAsync<JwtPayload>(token, {
					secret: this.JWT_SECRET_REFRESH,
				});
				await this.redisService.del(`jwt:jti:${p.jti}`);
				await this.revokeAllSessions(p.id);
			} catch {}
		}
		res.clearCookie('refreshToken', {
			domain: this.COOKIE_DOMAIN,
			secure: !isDev(this.configService),
			sameSite: isDev(this.configService) ? 'none' : 'lax',
			httpOnly: true,
		});
	}

	async validate(id: string) {
		const user = await this.userRepository.findOne({
			where: {
				id,
			},
		});

		if (!user) {
			throw new UnauthorizedException('Пользователя с таким id не существует!');
		}

		return user;
	}

	private async auth(res: Response, id: string) {
		const jtiForAccess = v4();
		const jtiForRefresh = v4();
		const { accessToken, refreshToken } = await this.generateTokens(
			id,
			jtiForAccess,
			jtiForRefresh,
		);
		await this.redisService.set(`jwt:jti:${jtiForRefresh}`, 0, this.REFRESH_TTL_SEC);
		this.setCookie(res, refreshToken, new Date(Date.now() + this.REFRESH_TTL_SEC * 1000));

		return { accessToken };
	}

	private async generateTokens(id: string, jtiForAccess: string, jtiForRefresh: string) {
		const version = await this.userRepository.findOne({
			where: {
				id,
			},
			select: {
				tokenVersion: true,
			},
		});
		const versionFromDb = version?.tokenVersion;
		if (versionFromDb == null) throw new UnauthorizedException();

		const payloadForAccess: JwtPayload = {
			id,
			jti: jtiForAccess,
			version: versionFromDb,
			type: 'access',
		};
		const payloadForRefresh: JwtPayload = {
			id,
			jti: jtiForRefresh,
			version: versionFromDb,
			type: 'refresh',
		};

		const accessToken = this.jwtService.sign(payloadForAccess, {
			secret: this.JWT_SECRET_ACCESS,
			expiresIn: this.JWT_ACCESS_TOKEN_TTL as any,
		});

		const refreshToken = this.jwtService.sign(payloadForRefresh, {
			secret: this.JWT_SECRET_REFRESH,
			expiresIn: this.REFRESH_TTL_SEC as any,
		});

		return {
			accessToken,
			refreshToken,
		};
	}

	private setCookie(res: Response, value: string, expires: Date) {
		res.cookie('refreshToken', value, {
			httpOnly: true,
			domain: this.COOKIE_DOMAIN,
			expires,
			secure: !isDev(this.configService),
			sameSite: isDev(this.configService) ? 'none' : 'lax',
		});
	}
	async revokeAllSessions(id: string) {
		await this.userRepository.increment({ id }, 'tokenVersion', 1);
	}
}
