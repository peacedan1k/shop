import {
  CanActivate,
  ExecutionContext,
  Injectable,
  PayloadTooLargeException,
} from '@nestjs/common';

const MAX_BODY = 10 * 1024 * 1024 + 64 * 1024; // файл + запас на multipart-заголовки

@Injectable()
export class MaxContentLengthGuard implements CanActivate {
  canActivate(ctx: ExecutionContext): boolean {
    const req = ctx.switchToHttp().getRequest();
    const length = Number(req.headers['content-length']);
    if (length > MAX_BODY) {
      throw new PayloadTooLargeException('Можно загружать не больше 10мб');
    }
    return true;
  }
}
