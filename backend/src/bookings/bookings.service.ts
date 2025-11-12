import { Injectable } from '@nestjs/common';
import { ReserveBookingDto } from './dto/reserve-booking.dto';
import { BookingsRepository, BookingRecord } from './bookings.repository';

/**
 * Сервис бизнес-логики для бронирований.
 */
@Injectable()
export class BookingsService {
  constructor(private readonly bookingsRepository: BookingsRepository) {}

  /**
   * Создает новое бронирование и возвращает агрегированную информацию.
   */
  reserve(dto: ReserveBookingDto): Promise<BookingRecord> {
    return this.bookingsRepository.reserveSeat(dto.event_id, dto.user_id);
  }
}
