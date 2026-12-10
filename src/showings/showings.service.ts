import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { documentId, readStringField } from '../common/refs';
import { buildSeatGrid } from '../common/seats';
import { FilmsService } from '../films/films.service';
import { HallsService } from '../halls/halls.service';
import { CreateShowingDto } from './dto/create-showing.dto';
import { QueryShowingsDto } from './dto/query-showings.dto';
import { SeatAvailabilityDto } from './dto/seat-availability.dto';
import {
  PaginatedShowingsDto,
  ShowingResponseDto,
} from './dto/showing-response.dto';
import { Showing } from './schemas/showing.schema';

interface ShowingListItem {
  _id: Types.ObjectId;
  film: unknown;
  hall: unknown;
  startsAt: Date;
  price: number;
}

@Injectable()
export class ShowingsService {
  constructor(
    @InjectModel(Showing.name) private readonly showingModel: Model<Showing>,
    private readonly filmsService: FilmsService,
    private readonly hallsService: HallsService,
  ) {}

  async create(dto: CreateShowingDto): Promise<ShowingResponseDto> {
    const film = await this.filmsService.findDocument(dto.filmId);
    if (!film) {
      throw new BadRequestException(`Film with id ${dto.filmId} not found`);
    }

    const hall = await this.hallsService.findOne(dto.hallId).catch((error: unknown) => {
      if (error instanceof NotFoundException) {
        throw new BadRequestException(`Hall with id ${dto.hallId} not found`);
      }
      throw error;
    });

    const startsAt = new Date(dto.startsAt);
    if (Number.isNaN(startsAt.getTime())) {
      throw new BadRequestException('startsAt must be a valid ISO 8601 date');
    }
    if (startsAt.getTime() <= Date.now()) {
      throw new BadRequestException('startsAt must be in the future');
    }

    const seats = buildSeatGrid(hall.rows, hall.seatsPerRow).map((seat) => ({
      row: seat.row,
      seat: seat.seat,
      bookingId: null,
    }));

    const showing = await this.showingModel.create({
      film: film._id,
      hall: hall._id,
      startsAt,
      price: dto.price,
      seats,
      bookings: [],
    });

    return ShowingResponseDto.from({
      id: showing._id.toString(),
      filmId: film._id.toString(),
      hallId: hall._id.toString(),
      filmTitle: film.title,
      hallName: hall.name,
      startsAt: showing.startsAt,
      price: showing.price,
    });
  }

  async findAll(query: QueryShowingsDto): Promise<PaginatedShowingsDto> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const sort = query.sort ?? 'asc';
    const filter = this.buildFilter(query);
    const direction = sort === 'desc' ? -1 : 1;

    const [items, total] = await Promise.all([
      this.showingModel
        .find(filter)
        .sort({ startsAt: direction, _id: 1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .populate('film', 'title')
        .populate('hall', 'name')
        .select('film hall startsAt price')
        .lean<ShowingListItem[]>()
        .exec(),
      this.showingModel.countDocuments(filter).exec(),
    ]);

    return {
      items: items.map((showing) => this.toResponse(showing)),
      total,
      page,
      limit,
    };
  }

  async findOne(id: string): Promise<ShowingResponseDto> {
    const showing = await this.showingModel
      .findById(id)
      .populate('film', 'title')
      .populate('hall', 'name')
      .select('film hall startsAt price')
      .lean<ShowingListItem>()
      .exec();

    if (!showing) {
      throw new NotFoundException(`Showing with id ${id} not found`);
    }

    return this.toResponse(showing);
  }

  async findSeats(id: string): Promise<SeatAvailabilityDto[]> {
    const showing = await this.showingModel
      .findById(id)
      .select('seats')
      .lean<{ seats: { row: number; seat: number; bookingId: unknown }[] }>()
      .exec();

    if (!showing) {
      throw new NotFoundException(`Showing with id ${id} not found`);
    }

    return showing.seats.map((seat) =>
      SeatAvailabilityDto.from(seat.row, seat.seat, seat.bookingId != null),
    );
  }

  private buildFilter(query: QueryShowingsDto): Record<string, unknown> {
    const filter: Record<string, unknown> = {};

    if (query.filmId) {
      filter.film = new Types.ObjectId(query.filmId);
    }

    if (query.date) {
      const from = new Date(`${query.date}T00:00:00.000Z`);
      const to = new Date(from);
      to.setUTCDate(to.getUTCDate() + 1);
      filter.startsAt = { $gte: from, $lt: to };
    }

    return filter;
  }

  private toResponse(showing: ShowingListItem): ShowingResponseDto {
    return ShowingResponseDto.from({
      id: documentId(showing._id),
      filmId: documentId(showing.film),
      hallId: documentId(showing.hall),
      filmTitle: readStringField(showing.film, 'title'),
      hallName: readStringField(showing.hall, 'name'),
      startsAt: new Date(showing.startsAt),
      price: showing.price,
    });
  }
}
