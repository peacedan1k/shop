import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { FileModule } from './file/file.module.js';
import { ConfigModule } from '@nestjs/config';
import { RedisModule } from './common/services/redis/redis.module.js';
import { ScheduleModule } from '@nestjs/schedule';

@Module({
  imports: [FileModule,
     ConfigModule.forRoot({ isGlobal: true }),
     ScheduleModule.forRoot(),
      RedisModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
