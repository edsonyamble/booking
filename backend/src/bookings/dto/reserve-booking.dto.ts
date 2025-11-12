import { IsInt, IsNotEmpty, IsPositive, IsString } from 'class-validator';

/**
 * DTO для запроса на бронирование места.
 */
export class ReserveBookingDto {
  @IsInt({ message: 'Идентификатор события должен быть числом' })
  @IsPositive({ message: 'Идентификатор события должен быть положительным' })
  event_id!: number;

  @IsString({ message: 'Идентификатор пользователя должен быть строкой' })
  @IsNotEmpty({ message: 'Идентификатор пользователя обязателен' })
  user_id!: string;
}
