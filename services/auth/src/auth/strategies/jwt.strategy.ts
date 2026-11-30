import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { AuthService } from '../auth.service.js';
import { JwtPayload } from '../interfaces/jwt.interface.js';
import { Injectable } from '@nestjs/common';
import { UnauthorizedException } from '@nestjs/common';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
	constructor(
		private readonly authService: AuthService,
		private readonly configService: ConfigService,
	) {
		super({
			jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
			ignoreExpiration: false,
			secretOrKey: configService.getOrThrow<string>('JWT_SECRET_ACCESS'),
			algorithms: ['HS256'],
		});
	}

	async validate(payload: JwtPayload) {
		if (payload.type !== 'access') throw new UnauthorizedException();
		const user = await this.authService.validate(payload.id);
		if (user.tokenVersion !== payload.version) {
			throw new UnauthorizedException('Token revoked');
		}
		return user;
	}
}
