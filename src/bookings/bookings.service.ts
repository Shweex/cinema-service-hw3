import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { seatKey, type SeatCoord } from '../common/seats';
import { HallsService } from '../halls/halls.service';
import { Showing } from '../showings/schemas/showing.schema';
import { BookingResponseDto } from './dto/booking-response.dto';
import { CreateBookingDto } from './dto/create-booking.dto';

interface FlatBooking {
  _id: Types.ObjectId;
  showingId: Types.ObjectId;
  seats: SeatCoord[];
  totalPrice: number;
  createdAt: Date;
}

@Injectable()
export class BookingsService {
  constructor(
    @InjectModel(Showing.name) private readonly showingModel: Model<Showing>,
    private readonly hallsService: HallsService,
  ) {}

  async findAll(): Promise<BookingResponseDto[]> {
    const bookings = await this.showingModel
      .aggregate<FlatBooking>([
        { $unwind: '$bookings' },
        {
          $project: {
            _id: '$bookings._id',
            showingId: '$_id',
            seats: '$bookings.seats',
            totalPrice: '$bookings.totalPrice',
            createdAt: '$bookings.createdAt',
          },
        },
        { $sort: { createdAt: 1, _id: 1 } },
      ])
      .exec();

    return bookings.map((booking) =>
      BookingResponseDto.from({
        id: booking._id,
        showingId: booking.showingId,
        seats: booking.seats,
        totalPrice: booking.totalPrice,
        createdAt: booking.createdAt,
      }),
    );
  }

  async findByShowing(showingId: string): Promise<BookingResponseDto[]> {
    const showing = await this.showingModel
      .findById(showingId)
      .select('bookings')
      .lean<{ bookings: FlatBooking[] }>()
      .exec();

    if (!showing) {
      throw new NotFoundException(`Showing with id ${showingId} not found`);
    }

    return showing.bookings.map((booking) =>
      BookingResponseDto.from({
        id: booking._id,
        showingId,
        seats: booking.seats,
        totalPrice: booking.totalPrice,
        createdAt: booking.createdAt,
      }),
    );
  }

  async create(
    showingId: string,
    dto: CreateBookingDto,
  ): Promise<BookingResponseDto> {
    this.assertUniqueSeats(dto.seats);

    const showing = await this.showingModel
      .findById(showingId)
      .select('price hall')
      .lean<{ price: number; hall: Types.ObjectId }>()
      .exec();

    if (!showing) {
      throw new NotFoundException(`Showing with id ${showingId} not found`);
    }

    const hall = await this.hallsService.findOne(showing.hall.toString());
    for (const seat of dto.seats) {
      if (!this.hallsService.isSeatInHall(hall, seat.row, seat.seat)) {
        throw new BadRequestException(
          `Seat row ${seat.row} seat ${seat.seat} is outside hall layout (${hall.rows}x${hall.seatsPerRow})`,
        );
      }
    }

    const bookingId = new Types.ObjectId();
    const createdAt = new Date();
    const seats = dto.seats.map((seat) => ({ row: seat.row, seat: seat.seat }));
    const totalPrice = showing.price * seats.length;

    const result = await this.showingModel.updateOne(
      {
        _id: new Types.ObjectId(showingId),
        $and: seats.map((seat) => ({
          seats: {
            $elemMatch: {
              row: seat.row,
              seat: seat.seat,
              bookingId: null,
            },
          },
        })),
      },
      {
        $set: { 'seats.$[target].bookingId': bookingId },
        $push: {
          bookings: {
            _id: bookingId,
            seats,
            totalPrice,
            createdAt,
          },
        },
      },
      {
        arrayFilters: [
          {
            $or: seats.map((seat) => ({
              'target.row': seat.row,
              'target.seat': seat.seat,
            })),
          },
        ],
      },
    );

    if (result.matchedCount === 0) {
      throw new ConflictException(
        'One or more seats are already booked for this showing',
      );
    }

    return BookingResponseDto.from({
      id: bookingId,
      showingId,
      seats,
      totalPrice,
      createdAt,
    });
  }

  async remove(id: string): Promise<void> {
    const bookingId = new Types.ObjectId(id);
    const result = await this.showingModel.updateOne(
      { 'bookings._id': bookingId },
      {
        $set: { 'seats.$[target].bookingId': null },
        $pull: { bookings: { _id: bookingId } },
      },
      { arrayFilters: [{ 'target.bookingId': bookingId }] },
    );

    if (result.matchedCount === 0) {
      throw new NotFoundException(`Booking with id ${id} not found`);
    }
  }

  private assertUniqueSeats(seats: SeatCoord[]): void {
    if (seats.length === 0) {
      throw new BadRequestException('seats must be a non-empty array');
    }

    const seen = new Set<string>();
    for (const seat of seats) {
      const key = seatKey(seat.row, seat.seat);
      if (seen.has(key)) {
        throw new BadRequestException(
          `Seat row ${seat.row} seat ${seat.seat} is duplicated in the request`,
        );
      }
      seen.add(key);
    }
  }
}
