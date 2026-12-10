import { ApiProperty } from '@nestjs/swagger';

export class SeatAvailabilityDto {
  @ApiProperty({ example: 1 })
  row: number;

  @ApiProperty({ example: 2 })
  seat: number;

  @ApiProperty({
    example: false,
    description: 'True when the seat bookingId is set. Null means the seat is free.',
  })
  isBooked: boolean;

  static from(row: number, seat: number, isBooked: boolean): SeatAvailabilityDto {
    const dto = new SeatAvailabilityDto();
    dto.row = row;
    dto.seat = seat;
    dto.isBooked = isBooked;
    return dto;
  }
}
