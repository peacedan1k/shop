import {
	Column,
	CreateDateColumn,
	Entity,
	JoinColumn,
	ManyToOne,
	OneToMany,
	PrimaryGeneratedColumn,
	UpdateDateColumn,
} from 'typeorm';
import { Category } from '../../category/entities/category.entity.js';
import { Offer } from '../../offer/entities/offer.entity.js';

@Entity({ name: 'product' })
export class Product {
	@PrimaryGeneratedColumn('uuid')
	id: string;

	@Column({ type: 'varchar', name: 'name', length: 50, unique: true })
	name: string;

	@Column({ type: 'varchar', name: 'description', length: 255, unique: true })
	description: string;

	@Column({ type: 'integer', name: 'price_per_gram' })
	pricePerGram: number;

	@Column({ type: 'text', name: 'preview_photo_link', default: null, unique: true })
	previewPhotoLink: string;

	@ManyToOne('Category', 'products', { nullable: false, onDelete: 'NO ACTION' })
	@JoinColumn({ name: 'category_id' })
	category: Category;

	@OneToMany('Offer', 'product')
	offers: Offer[];

	@Column({ type: 'uuid', name: 'category_id' })
	categoryId: string;

	@CreateDateColumn({ type: 'timestamptz', name: 'created_at' })
	createdAt: Date;

	@UpdateDateColumn({ type: 'timestamptz', name: 'updated_at' })
	updatedAt: Date;
}
