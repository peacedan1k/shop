import { Module, Global } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { RedisService } from './redis.service.js';
import { createRedisClient } from '../../../config/redis.config.js';

@Global()
@Module({
  imports: [ConfigModule],
  providers: [
    RedisService,
    {
      provide: 'REDIS_CLIENT', // токен, под которым живет чистый клиент ioredis
      useFactory: (configService: ConfigService) => {
        return createRedisClient(configService);
      },
      inject: [ConfigService], // внедряем ConfigService в фабрику
    },
  ],
  exports: [RedisService, 'REDIS_CLIENT'],
})
export class RedisModule {}
