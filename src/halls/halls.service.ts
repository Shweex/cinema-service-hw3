import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { isDuplicateKeyError } from '../common/mongo-errors';
import { buildSeatGrid, type SeatCoord } from '../common/seats';
import { Showing } from '../showings/schemas/showing.schema';
import { CreateHallDto } from './dto/create-hall.dto';
import {
  HallDetailsResponseDto,
  HallResponseDto,
} from './dto/hall-response.dto';
import { Hall, type HallDocument } from './schemas/hall.schema';

@Injectable()
export class HallsService {
  constructor(
    @InjectModel(Hall.name) private readonly hallModel: Model<Hall>,
    @InjectModel(Showing.name) private readonly showingModel: Model<Showing>,
  ) {}

  async create(dto: CreateHallDto): Promise<HallResponseDto> {
    try {
      const hall = await this.hallModel.create({
        name: dto.name,
        rows: dto.rows,
        seatsPerRow: dto.seatsPerRow,
      });
      return HallResponseDto.from(hall);
    } catch (error) {
      if (isDuplicateKeyError(error)) {
        throw new ConflictException(
          `Hall with name "${dto.name}" already exists`,
        );
      }
      throw error;
    }
  }

  async findAll(): Promise<HallResponseDto[]> {
    const halls = await this.hallModel.find().sort({ name: 1, _id: 1 }).exec();
    return halls.map((hall) => HallResponseDto.from(hall));
  }

  async findOne(id: string): Promise<HallDocument> {
    const hall = await this.hallModel.findById(id).exec();
    if (!hall) {
      throw new NotFoundException(`Hall with id ${id} not found`);
    }
    return hall;
  }

  async findOneWithSeats(id: string): Promise<HallDetailsResponseDto> {
    const hall = await this.findOne(id);
    return HallDetailsResponseDto.fromWithSeats(
      hall,
      this.buildSeats(hall.rows, hall.seatsPerRow),
    );
  }

  buildSeats(rows: number, seatsPerRow: number): SeatCoord[] {
    return buildSeatGrid(rows, seatsPerRow);
  }

  isSeatInHall(
    hall: { rows: number; seatsPerRow: number },
    row: number,
    seat: number,
  ): boolean {
    return (
      Number.isInteger(row) &&
      Number.isInteger(seat) &&
      row >= 1 &&
      seat >= 1 &&
      row <= hall.rows &&
      seat <= hall.seatsPerRow
    );
  }

  async remove(id: string): Promise<void> {
    const hall = await this.hallModel.findById(id).exec();
    if (!hall) {
      throw new NotFoundException(`Hall with id ${id} not found`);
    }
    const referenced = await this.showingModel.exists({
      hall: new Types.ObjectId(id),
    });
    if (referenced) {
      throw new ConflictException(
        `Hall with id ${id} cannot be deleted because it is referenced by at least one showing`,
      );
    }
    await this.hallModel.deleteOne({ _id: hall._id }).exec();
  }
}
