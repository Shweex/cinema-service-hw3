import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsOptional,
  Max,
  Min,
  ValidateBy,
} from 'class-validator';
import { IsObjectId, OBJECT_ID_DESCRIPTION } from '../../common/object-id';

function isCalendarDate(value: unknown): boolean {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const [yearText, monthText, dayText] = value.split('-');
  const year = Number(yearText);
  const month = Number(monthText);
  const day = Number(dayText);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

export class QueryShowingsDto {
  @ApiPropertyOptional({
    example: '507f1f77bcf86cd799439011',
    description: `Keep showings of this film only. ${OBJECT_ID_DESCRIPTION}`,
  })
  @IsOptional()
  @IsObjectId()
  filmId?: string;

  @ApiPropertyOptional({
    example: '2030-06-15',
    description: 'Keep showings that start on this UTC day (YYYY-MM-DD)',
  })
  @IsOptional()
  @ValidateBy({
    name: 'isCalendarDate',
    validator: {
      validate: (value: unknown) => isCalendarDate(value),
      defaultMessage: () => 'date must be in YYYY-MM-DD format',
    },
  })
  date?: string;

  @ApiPropertyOptional({
    example: 1,
    description: 'Page number, integer starting from 1',
    default: 1,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;

  @ApiPropertyOptional({
    example: 20,
    description: 'Page size, integer from 1 to 100',
    default: 20,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number;

  @ApiPropertyOptional({
    enum: ['asc', 'desc'],
    description: 'Sort by startsAt. Showings with the same start time are ordered by id',
    default: 'asc',
  })
  @IsOptional()
  @IsIn(['asc', 'desc'], { message: 'sort must be asc or desc' })
  sort?: 'asc' | 'desc';
}
