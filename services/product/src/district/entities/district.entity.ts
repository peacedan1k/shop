import {
	Column,
	CreateDateColumn,
	Entity,
	OneToMany,
	PrimaryGeneratedColumn,
	UpdateDateColumn,
} from 'typeorm';
import { Offer } from '../../offer/entities/offer.entity.js';

@Entity({ name: 'district' })
export class District {
	@PrimaryGeneratedColumn('uuid')
	id: string;

	@Column({ type: 'varchar', name: 'name', length: 20, unique: true })
	name: string;

	@Column({ type: 'text', name: 'about_district' })
	aboutDistrict: string;

	@Column({ type: 'varchar', name: 'slug', length: 20, unique: true })
	slug: string;

	@OneToMany('Offer', 'district')
	offers: Offer[];

	@CreateDateColumn({ type: 'timestamptz', name: 'created_at' })
	createdAt: Date;

	@UpdateDateColumn({ type: 'timestamptz', name: 'updated_at' })
	updatedAt: Date;
}
