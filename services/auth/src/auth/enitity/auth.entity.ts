import {
	Column,
	CreateDateColumn,
	Entity,
	PrimaryGeneratedColumn,
	UpdateDateColumn,
} from 'typeorm';

@Entity({ name: 'user' })
export class AuthEntity {
	@PrimaryGeneratedColumn('uuid')
	id: string;

	@Column({ type: 'varchar', name: 'email', unique: true })
	email: string;

	@Column({ type: 'varchar', name: 'password', select: false })
	password: string;

	@Column({ type: 'varchar', length: 64 })
	name: string;

	@Column({ type: 'int', name: 'token_version', default: 0 })
	tokenVersion: number;

	@CreateDateColumn({ name: 'created_at' })
	createdAt: Date;

	@UpdateDateColumn({ name: 'updated_at' })
	updatedAt: Date;
}
