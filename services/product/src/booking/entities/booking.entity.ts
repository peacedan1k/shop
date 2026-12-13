import {
	Column,
	CreateDateColumn,
	Entity,
	OneToOne,
	PrimaryGeneratedColumn,
	UpdateDateColumn,
} from 'typeorm';
import type { Offer } from '../../offer/entities/offer.entity.js';
import type { Order } from '../../order/entities/order.entity.js';

@Entity({ name: 'booking' })
export class Booking {
	@PrimaryGeneratedColumn('uuid')
	id: string;

	@Column({ type: 'uuid', name: 'booked_by' })
	bookedBy: string;

	@Column({ type: 'timestamptz', name: 'expires_at' })
	expiresAt: Date;

	@OneToOne('Offer', 'booking')
	offer: Offer;

	@CreateDateColumn({ type: 'timestamptz', name: 'created_at' })
	createdAt: Date;

	@UpdateDateColumn({ type: 'timestamptz', name: 'updated_at' })
	updatedAt: Date;

	@OneToOne('Order', 'booking')
	order: Order;
}
