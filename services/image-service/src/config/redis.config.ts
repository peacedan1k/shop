import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

export function createRedisClient(configService: ConfigService): Redis.Redis {
  return new Redis.Redis({
    host: configService.getOrThrow<string>('REDIS_HOST'),
    port: configService.getOrThrow<number>('REDIS_PORT'),
    password: configService.getOrThrow<string>('REDIS_PASSWORD'),
  });
}
