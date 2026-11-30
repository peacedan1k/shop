import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { StorageService } from '../../storage/storage.service.js';
import { RedisService } from '../services/redis/redis.service.js';

const ONE_HOUR = 60 * 60 * 1000;

@Injectable()
export class CleanupService {
    private readonly logger = new Logger(CleanupService.name);

    constructor(
        private readonly storage: StorageService,
        private readonly redis: RedisService,
    ) {}

    @Cron(CronExpression.EVERY_10_SECONDS)
    async removeExpiredUploads() {
        const expired = await this.redis.zrangebyScore(
            Date.now() - ONE_HOUR,
        );

        for (const key of expired) {
            try {
                await this.storage.delete(key);
                await this.redis.zREM(key)
            } catch (err) {
                this.logger.error(`Не удалось удалить ${key}`, err as Error);
            }
        }

        this.logger.log(`Проверено просроченных загрузок: ${expired.length}`);
    }
}