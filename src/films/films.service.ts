import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Showing } from '../showings/schemas/showing.schema';
import { CreateFilmDto } from './dto/create-film.dto';
import { FilmResponseDto } from './dto/film-response.dto';
import { UpdateFilmDto } from './dto/update-film.dto';
import { Film, type FilmDocument } from './schemas/film.schema';

@Injectable()
export class FilmsService {
  constructor(
    @InjectModel(Film.name) private readonly filmModel: Model<Film>,
    @InjectModel(Showing.name) private readonly showingModel: Model<Showing>,
  ) {}

  async create(dto: CreateFilmDto): Promise<FilmResponseDto> {
    const film = await this.filmModel.create({
      title: dto.title,
      durationMinutes: dto.durationMinutes,
      releaseYear: dto.releaseYear,
    });
    return FilmResponseDto.from(film);
  }

  async findAll(): Promise<FilmResponseDto[]> {
    const films = await this.filmModel
      .find()
      .sort({ title: 1, _id: 1 })
      .exec();
    return films.map((film) => FilmResponseDto.from(film));
  }

  async findOne(id: string): Promise<FilmResponseDto> {
    const film = await this.filmModel.findById(id).exec();
    if (!film) {
      throw new NotFoundException(`Film with id ${id} not found`);
    }
    return FilmResponseDto.from(film);
  }

  async findDocument(id: string): Promise<FilmDocument | null> {
    return this.filmModel.findById(id).exec();
  }

  async update(id: string, dto: UpdateFilmDto): Promise<FilmResponseDto> {
    const film = await this.filmModel.findById(id).exec();
    if (!film) {
      throw new NotFoundException(`Film with id ${id} not found`);
    }
    if (dto.title !== undefined) {
      film.title = dto.title;
    }
    if (dto.durationMinutes !== undefined) {
      film.durationMinutes = dto.durationMinutes;
    }
    if (dto.releaseYear !== undefined) {
      film.releaseYear = dto.releaseYear;
    }
    await film.save();
    return FilmResponseDto.from(film);
  }

  async remove(id: string): Promise<void> {
    const film = await this.filmModel.findById(id).exec();
    if (!film) {
      throw new NotFoundException(`Film with id ${id} not found`);
    }
    const referenced = await this.showingModel.exists({
      film: new Types.ObjectId(id),
    });
    if (referenced) {
      throw new ConflictException(
        `Film with id ${id} cannot be deleted because it is referenced by at least one showing`,
      );
    }
    await this.filmModel.deleteOne({ _id: film._id }).exec();
  }
}
