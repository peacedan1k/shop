import { Injectable, Logger, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export interface Subaddress {
	address: string;
	addressIndex: number;
}

export interface Transfer {
	amount: bigint;
	confirmations: number;
	subaddrIndex: number;
	txid: string;
}

@Injectable()
export class Monero {
	private readonly logger = new Logger(Monero.name);
	private readonly rpcUrl: string;

	constructor(private readonly configService: ConfigService) {
		this.rpcUrl = this.configService.getOrThrow<string>('MONERO_WALLET_RPC_URL');
	}

	async createSubaddress(label: string): Promise<Subaddress> {
		const res = await fetch(this.rpcUrl, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				jsonrpc: '2.0',
				id: '0',
				method: 'create_address',
				params: { account_index: 0, label },
			}),
		});

		if (!res.ok) {
			this.logger.error(`monero-wallet-rpc HTTP ${res.status}`);
			throw new ServiceUnavailableException('Сервис оплаты недоступен');
		}

		const json = await res.json();
		if (json.error) {
			this.logger.error(`monero-wallet-rpc error: ${JSON.stringify(json.error)}`);
			throw new ServiceUnavailableException('Сервис оплаты недоступен');
		}

		const { address, address_index } = json.result ?? {};
		if (
			typeof address !== 'string' ||
			address.length === 0 ||
			typeof address_index !== 'number'
		) {
			throw new ServiceUnavailableException('Некорректный ответ сервиса оплаты');
		}

		return { address, addressIndex: address_index };
	}

	async getTransfers(subaddressIndex: number): Promise<Transfer[]> {
		const res = await fetch(this.rpcUrl, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				jsonrpc: '2.0',
				id: '0',
				method: 'get_transfers',
				params: { account_index: 0, in: true, subaddr_indices: [subaddressIndex] },
			}),
		});

		if (!res.ok) {
			this.logger.error(`monero-wallet-rpc HTTP ${res.status}`);
			throw new ServiceUnavailableException('Сервис оплаты недоступен');
		}

		const json = await res.json();
		if (json.error) {
			this.logger.error(`monero-wallet-rpc error: ${JSON.stringify(json.error)}`);
			throw new ServiceUnavailableException('Сервис оплаты недоступен');
		}

		const incoming: any[] = json.result?.in ?? [];
		return incoming.map((t) => ({
			amount: BigInt(t.amount),
			confirmations: t.confirmations,
			subaddrIndex: t.subaddr_index.minor,
			txid: t.txid,
		}));
	}
}
