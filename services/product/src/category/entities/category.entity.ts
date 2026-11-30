import {
	Column,
	CreateDateColumn,
	Entity,
	OneToMany,
	PrimaryGeneratedColumn,
	UpdateDateColumn,
} from 'typeorm';
import type { Product } from '../../product/entities/product.entity.js';

@Entity({ name: 'category' })
export class Category {
	@PrimaryGeneratedColumn('uuid')
	id: string;

	@Column({ type: 'varchar', name: 'name', length: 40, unique: true })
	name: string;

	@Column({ type: 'varchar', name: 'slug', length: 30, unique: true })
	slug: string;

	@CreateDateColumn({ type: 'timestamptz', name: 'created_at' })
	createdAt: Date;

	@UpdateDateColumn({ type: 'timestamptz', name: 'updated_at' })
	updatedAt: Date;

	@OneToMany('Product', 'category')
	products: Product[];
}
