import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsPositive } from 'class-validator';

export class SeatDto {
  @ApiProperty({ example: 1, description: 'Row number, positive integer' })
  @IsInt()
  @IsPositive()
  row: number;

  @ApiProperty({ example: 2, description: 'Seat number in the row, positive integer' })
  @IsInt()
  @IsPositive()
  seat: number;
}
