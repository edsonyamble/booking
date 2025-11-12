import { Test, TestingModule } from '@nestjs/testing';
import { BookingsService } from './bookings.service';
import { BookingsRepository, BookingRecord } from './bookings.repository';
import { ReserveBookingDto } from './dto/reserve-booking.dto';

describe('BookingsService', () => {
  let service: BookingsService;
  let repository: BookingsRepository;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BookingsService,
        {
          provide: BookingsRepository,
          useValue: {
            reserveSeat: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<BookingsService>(BookingsService);
    repository = module.get<BookingsRepository>(BookingsRepository);
  });

  it('должен проксировать бронирование в репозиторий', async () => {
    const dto: ReserveBookingDto = { event_id: 1, user_id: 'user123' };
    const booking: BookingRecord = {
      id: 10,
      eventId: 1,
      userId: 'user123',
      createdAt: new Date('2025-01-01T00:00:00.000Z'),
      remainingSeats: 9,
    };

    const reserveSeatSpy = jest.spyOn(repository, 'reserveSeat');
    reserveSeatSpy.mockResolvedValueOnce(booking);

    await expect(service.reserve(dto)).resolves.toEqual(booking);
    expect(reserveSeatSpy).toHaveBeenCalledWith(dto.event_id, dto.user_id);
  });
});
