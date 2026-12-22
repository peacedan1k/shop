import {
	Column,
	CreateDateColumn,
	Entity,
	JoinColumn,
	ManyToOne,
	OneToOne,
	PrimaryGeneratedColumn,
	UpdateDateColumn,
	OneToMany,
} from 'typeorm';
import type { Product } from '../../product/entities/product.entity.js';
import type { District } from '../../district/entities/district.entity.js';
import type { Booking } from '../../booking/entities/booking.entity.js';
import { Order } from '../../order/entities/order.entity.js';

@Entity({ name: 'offer' })
export class Offer {
	@PrimaryGeneratedColumn('uuid')
	id: string;

	@ManyToOne('Product', 'offers', { nullable: false, onDelete: 'NO ACTION' })
	@JoinColumn({ name: 'product_id' })
	product: Product;

	@Column({ type: 'uuid', name: 'product_id' })
	productId: string;

	@ManyToOne('District', 'offers', { nullable: false, onDelete: 'NO ACTION' })
	@JoinColumn({ name: 'district_id' })
	district: District;

	@Column({ type: 'uuid', name: 'district_id' })
	districtId: string;

	@OneToOne('Booking', 'offer', { nullable: true, onDelete: 'SET NULL' })
	@JoinColumn({ name: 'booked_id' })
	booking: Booking | null;

	@Column({ type: 'uuid', name: 'booked_id', nullable: true })
	bookedId: string | null;

	@Column({ type: 'point', name: 'coordinates' })
	coordinates: string;

	@Column({ type: 'text', name: 'image_link' })
	imageLink: string;

	@Column({ type: 'smallint', name: 'weight' })
	weight: number;

	@Column({ type: 'uuid', name: 'created_by' })
	createdBy: string;

	@CreateDateColumn({ type: 'timestamptz', name: 'created_at' })
	createdAt: Date;

	@UpdateDateColumn({ type: 'timestamptz', name: 'updated_at' })
	updatedAt: Date;

	@OneToMany('Order', 'offer')
	orders: Order[];
}
