import { Injectable, ConflictException} from '@nestjs/common';
import { CreateBookingDto } from './dto/create-booking.dto.js';
import { UpdateBookingDto } from './dto/update-booking.dto.js';
import { Repository, DataSource, EntityManager} from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { Booking } from './entities/booking.entity.js';
import { Offer } from '../offer/entities/offer.entity.js';


const BOOKING_TTL_MS = 15 * 60 * 1000;

@Injectable()
export class BookingService {
	constructor(
		@InjectRepository(Booking)
		private bookingRepository:Repository<Booking>,
		private readonly dataSource: DataSource,
	){}

	findAll() {
		return `This action returns all booking`;
	}

	findOne(id: number) {
		return `This action returns a #${id} booking`;
	}

	update(id: number, updateBookingDto: UpdateBookingDto) {
		return `This action updates a #${id} booking`;
	}

	remove(id: number) {
		return `This action removes a #${id} booking`;
	}
    
async createWithManager(manager: EntityManager, offerId: string, userId: string) {
    const booking = manager.create(Booking, {
        bookedBy: userId,
        expiresAt: new Date(Date.now() + BOOKING_TTL_MS),
    });
    await manager.save(booking);

    const result = await manager
        .createQueryBuilder()
        .update(Offer)
        .set({ bookedId: booking.id })
        .where('id = :offerId', { offerId })
        .andWhere('booked_id IS NULL')
        .execute();

    if (result.affected === 0) {
        throw new ConflictException('Оффер уже забронирован');
    }
    return booking;
}
}

