import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { OBJECT_ID_DESCRIPTION, ParseObjectIdPipe } from '../common/object-id';
import { CreateShowingDto } from './dto/create-showing.dto';
import { QueryShowingsDto } from './dto/query-showings.dto';
import { SeatAvailabilityDto } from './dto/seat-availability.dto';
import {
  PaginatedShowingsDto,
  ShowingResponseDto,
} from './dto/showing-response.dto';
import { ShowingsService } from './showings.service';

@ApiTags('showings')
@Controller('showings')
export class ShowingsController {
  constructor(private readonly showingsService: ShowingsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a showing and fill its seats from the hall' })
  @ApiBody({ type: CreateShowingDto })
  @ApiCreatedResponse({
    description:
      'Showing created. The seats and bookings arrays are not included in the body',
    type: ShowingResponseDto,
  })
  @ApiBadRequestResponse({
    description:
      'filmId or hallId is not an ObjectId or points to a missing document, startsAt is not a future ISO 8601 date, or price is not a positive integer',
  })
  create(@Body() dto: CreateShowingDto): Promise<ShowingResponseDto> {
    return this.showingsService.create(dto);
  }

  @Get()
  @ApiOperation({
    summary: 'List showings with database-side filters, sorting and pagination',
  })
  @ApiOkResponse({
    description:
      'Page of showings with film and hall names. seats and bookings are omitted',
    type: PaginatedShowingsDto,
  })
  @ApiBadRequestResponse({
    description:
      'page or limit is not an integer in range, date is not YYYY-MM-DD, sort is not asc or desc, or filmId is not an ObjectId',
  })
  findAll(@Query() query: QueryShowingsDto): Promise<PaginatedShowingsDto> {
    return this.showingsService.findAll(query);
  }

  @Get(':id/seats')
  @ApiOperation({ summary: 'List seats of a showing with booked flag' })
  @ApiParam({ name: 'id', description: OBJECT_ID_DESCRIPTION })
  @ApiOkResponse({
    description:
      'Every seat of the hall. isBooked is derived from bookingId (null means free)',
    type: SeatAvailabilityDto,
    isArray: true,
  })
  @ApiBadRequestResponse({
    description: 'id is not a 24-character hexadecimal ObjectId',
  })
  @ApiNotFoundResponse({ description: 'Showing with this id does not exist' })
  findSeats(
    @Param('id', ParseObjectIdPipe) id: string,
  ): Promise<SeatAvailabilityDto[]> {
    return this.showingsService.findSeats(id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a showing by id' })
  @ApiParam({ name: 'id', description: OBJECT_ID_DESCRIPTION })
  @ApiOkResponse({
    description:
      'Showing with film and hall names. seats and bookings are omitted',
    type: ShowingResponseDto,
  })
  @ApiBadRequestResponse({
    description: 'id is not a 24-character hexadecimal ObjectId',
  })
  @ApiNotFoundResponse({ description: 'Showing with this id does not exist' })
  findOne(
    @Param('id', ParseObjectIdPipe) id: string,
  ): Promise<ShowingResponseDto> {
    return this.showingsService.findOne(id);
  }
}
