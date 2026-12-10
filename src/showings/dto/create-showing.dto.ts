import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsISO8601, IsPositive } from 'class-validator';
import { IsObjectId, OBJECT_ID_DESCRIPTION } from '../../common/object-id';

export class CreateShowingDto {
  @ApiProperty({
    example: '507f1f77bcf86cd799439011',
    description: OBJECT_ID_DESCRIPTION,
  })
  @IsObjectId()
  filmId: string;

  @ApiProperty({
    example: '507f1f77bcf86cd799439012',
    description: OBJECT_ID_DESCRIPTION,
  })
  @IsObjectId()
  hallId: string;

  @ApiProperty({
    example: '2030-06-15T18:30:00.000Z',
    description: 'ISO 8601 start datetime in the future',
  })
  @IsISO8601({}, { message: 'startsAt must be a valid ISO 8601 date' })
  startsAt: string;

  @ApiProperty({
    example: 12500,
    description: 'Ticket price in the smallest currency unit (kopiykas)',
  })
  @IsInt({ message: 'price must be a positive integer' })
  @IsPositive({ message: 'price must be a positive integer' })
  price: number;
}
