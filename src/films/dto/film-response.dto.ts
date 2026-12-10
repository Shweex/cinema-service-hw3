import { ApiProperty } from '@nestjs/swagger';
import { OBJECT_ID_DESCRIPTION } from '../../common/object-id';
import { documentId } from '../../common/refs';

export class FilmResponseDto {
  @ApiProperty({
    example: '507f1f77bcf86cd799439011',
    description: OBJECT_ID_DESCRIPTION,
  })
  id: string;

  @ApiProperty({ example: 'Inception' })
  title: string;

  @ApiProperty({ example: 148 })
  durationMinutes: number;

  @ApiProperty({ example: 2010 })
  releaseYear: number;

  static from(film: {
    _id: unknown;
    title: string;
    durationMinutes: number;
    releaseYear: number;
  }): FilmResponseDto {
    const dto = new FilmResponseDto();
    dto.id = documentId(film._id);
    dto.title = film.title;
    dto.durationMinutes = film.durationMinutes;
    dto.releaseYear = film.releaseYear;
    return dto;
  }
}
