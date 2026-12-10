import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { OBJECT_ID_DESCRIPTION, ParseObjectIdPipe } from '../common/object-id';
import { CreateFilmDto } from './dto/create-film.dto';
import { FilmResponseDto } from './dto/film-response.dto';
import { UpdateFilmDto } from './dto/update-film.dto';
import { FilmsService } from './films.service';

@ApiTags('films')
@Controller('films')
export class FilmsController {
  constructor(private readonly filmsService: FilmsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a film' })
  @ApiBody({ type: CreateFilmDto })
  @ApiCreatedResponse({ description: 'Film created', type: FilmResponseDto })
  @ApiBadRequestResponse({
    description: 'A field is missing or has the wrong type',
  })
  create(@Body() dto: CreateFilmDto): Promise<FilmResponseDto> {
    return this.filmsService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'List all films' })
  @ApiOkResponse({
    description: 'Array of films. Empty array when there are no films',
    type: FilmResponseDto,
    isArray: true,
  })
  findAll(): Promise<FilmResponseDto[]> {
    return this.filmsService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a film by id' })
  @ApiParam({ name: 'id', description: OBJECT_ID_DESCRIPTION })
  @ApiOkResponse({ description: 'Film found', type: FilmResponseDto })
  @ApiBadRequestResponse({
    description: 'id is not a 24-character hexadecimal ObjectId',
  })
  @ApiNotFoundResponse({ description: 'Film with this id does not exist' })
  findOne(
    @Param('id', ParseObjectIdPipe) id: string,
  ): Promise<FilmResponseDto> {
    return this.filmsService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a film' })
  @ApiParam({ name: 'id', description: OBJECT_ID_DESCRIPTION })
  @ApiBody({ type: UpdateFilmDto })
  @ApiOkResponse({ description: 'Film updated', type: FilmResponseDto })
  @ApiBadRequestResponse({
    description:
      'id is not a valid ObjectId, or a field in the body has the wrong type',
  })
  @ApiNotFoundResponse({ description: 'Film with this id does not exist' })
  update(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() dto: UpdateFilmDto,
  ): Promise<FilmResponseDto> {
    return this.filmsService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a film' })
  @ApiParam({ name: 'id', description: OBJECT_ID_DESCRIPTION })
  @ApiNoContentResponse({ description: 'Film deleted. Response body is empty' })
  @ApiBadRequestResponse({
    description: 'id is not a 24-character hexadecimal ObjectId',
  })
  @ApiNotFoundResponse({ description: 'Film with this id does not exist' })
  @ApiConflictResponse({
    description: 'At least one showing references this film',
  })
  remove(@Param('id', ParseObjectIdPipe) id: string): Promise<void> {
    return this.filmsService.remove(id);
  }
}
