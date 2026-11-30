import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { Request } from 'express';
import { AuthEntity } from '../enitity/auth.entity.js';

// Создаем свой интерфейс прямо здесь, локально
interface RequestWithUser extends Request {
	user: AuthEntity;
}

export const Authorized = createParamDecorator((data: keyof AuthEntity, ctx: ExecutionContext) => {
	// Приводим запрос к нашему локальному интерфейсу
	const request = ctx.switchToHttp().getRequest<RequestWithUser>();
	const user = request.user;

	return data ? user[data] : user;
});
