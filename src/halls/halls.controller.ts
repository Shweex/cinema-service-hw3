import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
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
import { CreateHallDto } from './dto/create-hall.dto';
import {
  HallDetailsResponseDto,
  HallResponseDto,
} from './dto/hall-response.dto';
import { HallsService } from './halls.service';

@ApiTags('halls')
@Controller('halls')
export class HallsController {
  constructor(private readonly hallsService: HallsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a hall' })
  @ApiBody({ type: CreateHallDto })
  @ApiCreatedResponse({ description: 'Hall created', type: HallResponseDto })
  @ApiBadRequestResponse({
    description:
      'A field is missing, has the wrong type, or rows/seatsPerRow is not a positive integer',
  })
  @ApiConflictResponse({ description: 'A hall with this name already exists' })
  create(@Body() dto: CreateHallDto): Promise<HallResponseDto> {
    return this.hallsService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'List all halls' })
  @ApiOkResponse({
    description: 'Array of halls',
    type: HallResponseDto,
    isArray: true,
  })
  findAll(): Promise<HallResponseDto[]> {
    return this.hallsService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a hall together with its computed seats' })
  @ApiParam({ name: 'id', description: OBJECT_ID_DESCRIPTION })
  @ApiOkResponse({
    description:
      'Hall with a seats array built from rows and seatsPerRow. A 3x5 hall returns 15 seats',
    type: HallDetailsResponseDto,
  })
  @ApiBadRequestResponse({
    description: 'id is not a 24-character hexadecimal ObjectId',
  })
  @ApiNotFoundResponse({ description: 'Hall with this id does not exist' })
  findOne(
    @Param('id', ParseObjectIdPipe) id: string,
  ): Promise<HallDetailsResponseDto> {
    return this.hallsService.findOneWithSeats(id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a hall' })
  @ApiParam({ name: 'id', description: OBJECT_ID_DESCRIPTION })
  @ApiNoContentResponse({ description: 'Hall deleted. Response body is empty' })
  @ApiBadRequestResponse({
    description: 'id is not a 24-character hexadecimal ObjectId',
  })
  @ApiNotFoundResponse({ description: 'Hall with this id does not exist' })
  @ApiConflictResponse({
    description: 'At least one showing references this hall',
  })
  remove(@Param('id', ParseObjectIdPipe) id: string): Promise<void> {
    return this.hallsService.remove(id);
  }
}
