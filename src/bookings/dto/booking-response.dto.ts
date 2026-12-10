import { ApiProperty } from '@nestjs/swagger';
import { OBJECT_ID_DESCRIPTION } from '../../common/object-id';
import { documentId } from '../../common/refs';
import type { SeatCoord } from '../../common/seats';

export class BookingSeatResponseDto {
  @ApiProperty({ example: 1 })
  row: number;

  @ApiProperty({ example: 2 })
  seat: number;
}

export class BookingResponseDto {
  @ApiProperty({
    example: '507f1f77bcf86cd799439011',
    description: OBJECT_ID_DESCRIPTION,
  })
  id: string;

  @ApiProperty({
    example: '507f1f77bcf86cd799439012',
    description: OBJECT_ID_DESCRIPTION,
  })
  showingId: string;

  @ApiProperty({ type: [BookingSeatResponseDto] })
  seats: SeatCoord[];

  @ApiProperty({ example: 25000, description: 'Total price in kopiykas' })
  totalPrice: number;

  @ApiProperty({ example: '2030-06-01T12:00:00.000Z' })
  createdAt: string;

  static from(input: {
    id: unknown;
    showingId: unknown;
    seats: SeatCoord[];
    totalPrice: number;
    createdAt: Date | string;
  }): BookingResponseDto {
    const dto = new BookingResponseDto();
    dto.id = documentId(input.id);
    dto.showingId = documentId(input.showingId);
    dto.seats = input.seats.map((seat) => ({ row: seat.row, seat: seat.seat }));
    dto.totalPrice = input.totalPrice;
    dto.createdAt =
      input.createdAt instanceof Date
        ? input.createdAt.toISOString()
        : new Date(input.createdAt).toISOString();
    return dto;
  }
}
