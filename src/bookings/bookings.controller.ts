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
import { BookingsService } from './bookings.service';
import { BookingResponseDto } from './dto/booking-response.dto';
import { CreateBookingDto } from './dto/create-booking.dto';

@ApiTags('bookings')
@Controller()
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Get('bookings')
  @ApiOperation({
    summary: 'List every booking stored inside showing documents',
  })
  @ApiOkResponse({
    description: 'Array of bookings collected from all showings',
    type: BookingResponseDto,
    isArray: true,
  })
  findAll(): Promise<BookingResponseDto[]> {
    return this.bookingsService.findAll();
  }

  @Post('showings/:id/bookings')
  @ApiOperation({
    summary: 'Book seats with one atomic update of the showing document',
  })
  @ApiParam({ name: 'id', description: OBJECT_ID_DESCRIPTION })
  @ApiBody({ type: CreateBookingDto })
  @ApiCreatedResponse({
    description: 'Booking created with id and total price in kopiykas',
    type: BookingResponseDto,
  })
  @ApiBadRequestResponse({
    description:
      'Showing id is not an ObjectId, seats is empty or contains a duplicate or a non-positive integer, or a seat is outside the hall layout',
  })
  @ApiNotFoundResponse({ description: 'Showing with this id does not exist' })
  @ApiConflictResponse({
    description:
      'At least one requested seat is already booked. No seat from the list is booked',
  })
  create(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() dto: CreateBookingDto,
  ): Promise<BookingResponseDto> {
    return this.bookingsService.create(id, dto);
  }

  @Get('showings/:id/bookings')
  @ApiOperation({ summary: 'List bookings embedded in one showing' })
  @ApiParam({ name: 'id', description: OBJECT_ID_DESCRIPTION })
  @ApiOkResponse({
    description: 'Bookings array of the showing document',
    type: BookingResponseDto,
    isArray: true,
  })
  @ApiBadRequestResponse({
    description: 'id is not a 24-character hexadecimal ObjectId',
  })
  @ApiNotFoundResponse({ description: 'Showing with this id does not exist' })
  findByShowing(
    @Param('id', ParseObjectIdPipe) id: string,
  ): Promise<BookingResponseDto[]> {
    return this.bookingsService.findByShowing(id);
  }

  @Delete('bookings/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Cancel a booking and free its seats in one update',
  })
  @ApiParam({ name: 'id', description: OBJECT_ID_DESCRIPTION })
  @ApiNoContentResponse({
    description: 'Booking cancelled. Response body is empty',
  })
  @ApiBadRequestResponse({
    description: 'id is not a 24-character hexadecimal ObjectId',
  })
  @ApiNotFoundResponse({
    description: 'No showing contains a booking with this id',
  })
  remove(@Param('id', ParseObjectIdPipe) id: string): Promise<void> {
    return this.bookingsService.remove(id);
  }
}
