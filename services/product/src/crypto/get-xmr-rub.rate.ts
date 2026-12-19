import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Logger } from '@nestjs/common';
import { RedisService } from '../common/redis/redis.service.js';

@Injectable()
export class XmrToRub {
    constructor(
        private readonly configService: ConfigService,
        private readonly redisService: RedisService
    ) {}
    private readonly logger = new Logger(XmrToRub.name);
    async getXmrRubRate(): Promise<bigint> {
        const rate = await this.redisService.get('XMRtoRUB');
        if(rate){
            return BigInt(rate);
        }
        const res = await fetch(
            'https://pro-api.coinmarketcap.com/v1/cryptocurrency/quotes/latest?symbol=XMR&convert=RUB',
            {
                headers: {
                    'X-CMC_PRO_API_KEY': this.configService.getOrThrow('COINMARKETCUP_API_KEY'),
                    Accept: 'application/json',
                },
            },
        );
        if (!res.ok) {
            const body = await res.text();
    this.logger.error(`CoinMarketCap ${res.status}: ${body}`);
    throw new ServiceUnavailableException('Курс временно недоступен');
        }
        const json = await res.json();
        const price = json.data.XMR.quote.RUB.price;
        if (typeof price !== 'number' || price <= 0) {
            throw new ServiceUnavailableException('Некорректный курс');
        }
        await this.redisService.set("XMRtoRUB", price, 1 * 60 * 60 )
        return BigInt(Math.round(price));
    }
}
