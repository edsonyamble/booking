import {
  ConflictException,
  Inject,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { Pool } from 'pg';
import { PG_POOL } from '../database/database.constants';

export interface BookingRecord {
  id: number;
  eventId: number;
  userId: string;
  createdAt: Date;
  remainingSeats: number;
}

/**
 * Репозиторий для работы с таблицами Postgres без ORM.
 */
@Injectable()
export class BookingsRepository {
  private readonly logger = new Logger(BookingsRepository.name);

  constructor(@Inject(PG_POOL) private readonly pool: Pool) {}

  /**
   * Осуществляет бронирование места внутри транзакции.
   */
  async reserveSeat(eventId: number, userId: string): Promise<BookingRecord> {
    const client = await this.pool.connect();

    try {
      await client.query('BEGIN');

      const eventResult = await client.query<{
        id: number;
        name: string;
        total_seats: number;
      }>('SELECT id, name, total_seats FROM events WHERE id = $1 FOR UPDATE', [
        eventId,
      ]);

      if (!eventResult.rowCount) {
        throw new NotFoundException('Событие не найдено');
      }

      const event = eventResult.rows[0];

      const existingBooking = await client.query(
        'SELECT 1 FROM bookings WHERE event_id = $1 AND user_id = $2',
        [eventId, userId],
      );

      if (existingBooking.rowCount) {
        throw new ConflictException(
          'Пользователь уже бронировал место на это событие',
        );
      }

      const seatCountResult = await client.query<{ count: string }>(
        'SELECT COUNT(*)::text AS count FROM bookings WHERE event_id = $1',
        [eventId],
      );

      const alreadyReserved = Number.parseInt(
        seatCountResult.rows[0].count,
        10,
      );

      if (alreadyReserved >= event.total_seats) {
        throw new ConflictException('Свободных мест больше нет');
      }

      const insertResult = await client.query<{
        id: number;
        event_id: number;
        user_id: string;
        created_at: Date;
      }>(
        'INSERT INTO bookings (event_id, user_id) VALUES ($1, $2) RETURNING id, event_id, user_id, created_at',
        [eventId, userId],
      );

      await client.query('COMMIT');

      const remainingSeats = event.total_seats - alreadyReserved - 1;

      return {
        id: insertResult.rows[0].id,
        eventId: insertResult.rows[0].event_id,
        userId: insertResult.rows[0].user_id,
        createdAt: insertResult.rows[0].created_at,
        remainingSeats,
      };
    } catch (error: unknown) {
      await client.query('ROLLBACK');

      if (
        error instanceof NotFoundException ||
        error instanceof ConflictException
      ) {
        throw error;
      }

      const details =
        error instanceof Error ? error.stack : JSON.stringify(error);
      this.logger.error('Не удалось выполнить бронирование', details);
      throw new InternalServerErrorException(
        'Не удалось сохранить бронирование',
      );
    } finally {
      void client.release();
    }
  }
}
