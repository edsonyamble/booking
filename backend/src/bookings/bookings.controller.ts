import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { BookingsService } from './bookings.service';
import { ReserveBookingDto } from './dto/reserve-booking.dto';


// HTTP контроллер для управления бронированиями.
 
@Controller('bookings')
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Post('reserve')
  @HttpCode(HttpStatus.CREATED)
  
  // Обрабатывает запрос на бронирование места.
   
  reserve(@Body() dto: ReserveBookingDto) {
    return this.bookingsService.reserve(dto);
  }
}
