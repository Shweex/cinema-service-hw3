import { ApiProperty } from '@nestjs/swagger';
import { OBJECT_ID_DESCRIPTION } from '../../common/object-id';
import { documentId } from '../../common/refs';
import type { SeatCoord } from '../../common/seats';

export class SeatDto {
  @ApiProperty({ example: 1 })
  row: number;

  @ApiProperty({ example: 1 })
  seat: number;
}

export class HallResponseDto {
  @ApiProperty({
    example: '507f1f77bcf86cd799439011',
    description: OBJECT_ID_DESCRIPTION,
  })
  id: string;

  @ApiProperty({ example: 'Main Hall' })
  name: string;

  @ApiProperty({ example: 3 })
  rows: number;

  @ApiProperty({ example: 5 })
  seatsPerRow: number;

  static from(hall: {
    _id: unknown;
    name: string;
    rows: number;
    seatsPerRow: number;
  }): HallResponseDto {
    const dto = new HallResponseDto();
    dto.id = documentId(hall._id);
    dto.name = hall.name;
    dto.rows = hall.rows;
    dto.seatsPerRow = hall.seatsPerRow;
    return dto;
  }
}

export class HallDetailsResponseDto extends HallResponseDto {
  @ApiProperty({
    type: [SeatDto],
    description: 'Seats computed from rows and seatsPerRow. They are not stored on the hall document.',
  })
  seats: SeatCoord[];

  static fromWithSeats(
    hall: {
      _id: unknown;
      name: string;
      rows: number;
      seatsPerRow: number;
    },
    seats: SeatCoord[],
  ): HallDetailsResponseDto {
    const dto = new HallDetailsResponseDto();
    dto.id = documentId(hall._id);
    dto.name = hall.name;
    dto.rows = hall.rows;
    dto.seatsPerRow = hall.seatsPerRow;
    dto.seats = seats;
    return dto;
  }
}
