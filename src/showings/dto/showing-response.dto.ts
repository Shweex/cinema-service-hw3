import { ApiProperty } from '@nestjs/swagger';
import { OBJECT_ID_DESCRIPTION } from '../../common/object-id';

export class ShowingResponseDto {
  @ApiProperty({
    example: '507f1f77bcf86cd799439011',
    description: OBJECT_ID_DESCRIPTION,
  })
  id: string;

  @ApiProperty({
    example: '507f1f77bcf86cd799439012',
    description: OBJECT_ID_DESCRIPTION,
  })
  filmId: string;

  @ApiProperty({
    example: '507f1f77bcf86cd799439013',
    description: OBJECT_ID_DESCRIPTION,
  })
  hallId: string;

  @ApiProperty({ example: 'Inception' })
  filmTitle: string;

  @ApiProperty({ example: 'Main Hall' })
  hallName: string;

  @ApiProperty({ example: '2030-06-15T18:30:00.000Z' })
  startsAt: string;

  @ApiProperty({ example: 12500, description: 'Ticket price in kopiykas' })
  price: number;

  static from(input: {
    id: string;
    filmId: string;
    hallId: string;
    filmTitle: string;
    hallName: string;
    startsAt: Date;
    price: number;
  }): ShowingResponseDto {
    const dto = new ShowingResponseDto();
    dto.id = input.id;
    dto.filmId = input.filmId;
    dto.hallId = input.hallId;
    dto.filmTitle = input.filmTitle;
    dto.hallName = input.hallName;
    dto.startsAt = input.startsAt.toISOString();
    dto.price = input.price;
    return dto;
  }
}

export class PaginatedShowingsDto {
  @ApiProperty({ type: [ShowingResponseDto] })
  items: ShowingResponseDto[];

  @ApiProperty({ example: 4 })
  total: number;

  @ApiProperty({ example: 1 })
  page: number;

  @ApiProperty({ example: 20 })
  limit: number;
}
