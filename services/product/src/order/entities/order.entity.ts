import {
    Column,
    CreateDateColumn,
    Entity,
    JoinColumn,
    ManyToOne,
    OneToOne,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
} from 'typeorm';
import type { Booking } from '../../booking/entities/booking.entity.js';
import type { Offer } from '../../offer/entities/offer.entity.js';

@Entity({ name: 'order' })
export class Order {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @ManyToOne('Offer', 'orders', { nullable: false, onDelete: 'NO ACTION' })
    @JoinColumn({ name: 'offer_id' })
    offer: Offer;

    @Column({ type: 'uuid', name: 'offer_id' })
    offerId: string;

    @Column({ type: 'uuid', name: 'booking_id', unique: true })
    bookingId: string;

    @OneToOne('Booking', 'order', { nullable: false, onDelete: 'NO ACTION' })
    @JoinColumn({ name: 'booking_id' })
    booking: Booking;

    @Column({ type: 'uuid', name: 'user_id' })
    userId: string;

    @Column({ type: 'varchar', name: 'currency', length: 10 })
    currency: string;

    @Column({ type: 'varchar', name: 'network', length: 20, nullable: true })
    network: string | null;

    @Column({ type: 'bigint', name: 'amount_minor' })
    amountMinor: string; // bigint приходит из pg строкой, см. ниже

    @Column({ type: 'varchar', name: 'status', length: 20, default: 'pending' })
    status: string;

    @Column({ type: 'varchar', name: 'payment_address', length: 120 })
    paymentAddress: string;

    @Column({ type: 'int', name: 'address_index' })
    addressIndex: number;

    @Column({ type: 'numeric', name: 'rate', precision: 18, scale: 8, nullable: true })
    rate: string | null;

    @Column({ type: 'timestamptz', name: 'expires_at' })
    expiresAt: Date;

    @Column({ type: 'timestamptz', name: 'paid_at', nullable: true })
    paidAt: Date | null;

    @CreateDateColumn({ type: 'timestamptz', name: 'created_at' })
    createdAt: Date;

    @UpdateDateColumn({ type: 'timestamptz', name: 'updated_at' })
    updatedAt: Date;
}