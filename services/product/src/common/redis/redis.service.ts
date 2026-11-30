import { Injectable, Inject } from '@nestjs/common';
import Redis from 'ioredis';

@Injectable()
export class RedisService {
	constructor(@Inject('REDIS_CLIENT') private readonly client: Redis.Redis) {}

	async set(key: string, value: any, seconds?: number, keepttl?: string) {
		if (seconds) {
			return await this.client.set(key, value, 'EX', seconds);
		}
		if (keepttl) {
			return await this.client.set(key, value, 'KEEPTTL');
		}
		return await this.client.set(key, value);
	}

	async get(key: string) {
		return await this.client.get(key);
	}
	async incr(key: string) {
		return await this.client.incr(key);
	}
	async del(key: string) {
		return await this.client.del(key);
	}
    async zREM(name:string,key:string){
        return await this.client.zrem(name, key)
    }
}