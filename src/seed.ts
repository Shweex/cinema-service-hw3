import 'reflect-metadata';
import 'dotenv/config';
import mongoose, { Types } from 'mongoose';
import { buildSeatGrid } from './common/seats';
import { FilmSchema } from './films/schemas/film.schema';
import { HallSchema } from './halls/schemas/hall.schema';
import { ShowingSchema } from './showings/schemas/showing.schema';

const FILM_INCEPTION = '111111111111111111111111';
const FILM_INTERSTELLAR = '222222222222222222222222';
const HALL_RED = '333333333333333333333333';
const HALL_BLUE = '444444444444444444444444';
const SHOWING_1 = '555555555555555555555551';
const SHOWING_2 = '555555555555555555555552';
const SHOWING_3 = '555555555555555555555553';
const SHOWING_4 = '555555555555555555555554';
const BOOKING_1 = '666666666666666666666666';

const FilmModel = mongoose.model('Film', FilmSchema);
const HallModel = mongoose.model('Hall', HallSchema);
const ShowingModel = mongoose.model('Showing', ShowingSchema);

async function insertIfMissing<T>(
  model: mongoose.Model<T>,
  id: string,
  document: Record<string, unknown>,
): Promise<void> {
  const existing = await model.findById(id).exec();
  if (!existing) {
    await model.create({
      _id: new Types.ObjectId(id),
      ...document,
    } as never);
  }
}

function seatsForHall(
  rows: number,
  seatsPerRow: number,
  bookingId: Types.ObjectId | null,
  booked: { row: number; seat: number }[],
) {
  const bookedKeys = new Set(booked.map((seat) => `${seat.row}:${seat.seat}`));
  return buildSeatGrid(rows, seatsPerRow).map((seat) => ({
    row: seat.row,
    seat: seat.seat,
    bookingId: bookedKeys.has(`${seat.row}:${seat.seat}`) ? bookingId : null,
  }));
}

async function seed(): Promise<void> {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('Environment validation failed: MONGODB_URI is required');
  }

  await mongoose.connect(uri);

  try {
    await insertIfMissing(FilmModel, FILM_INCEPTION, {
      title: 'Inception',
      durationMinutes: 148,
      releaseYear: 2010,
    });
    await insertIfMissing(FilmModel, FILM_INTERSTELLAR, {
      title: 'Interstellar',
      durationMinutes: 169,
      releaseYear: 2014,
    });

    await insertIfMissing(HallModel, HALL_RED, {
      name: 'Red Hall',
      rows: 5,
      seatsPerRow: 8,
    });
    await insertIfMissing(HallModel, HALL_BLUE, {
      name: 'Blue Hall',
      rows: 4,
      seatsPerRow: 6,
    });

    const bookingId = new Types.ObjectId(BOOKING_1);
    const bookedSeats = [
      { row: 1, seat: 1 },
      { row: 1, seat: 2 },
    ];

    await insertIfMissing(ShowingModel, SHOWING_1, {
      film: new Types.ObjectId(FILM_INCEPTION),
      hall: new Types.ObjectId(HALL_RED),
      startsAt: new Date('2030-06-15T18:30:00.000Z'),
      price: 12500,
      seats: seatsForHall(5, 8, bookingId, bookedSeats),
      bookings: [
        {
          _id: bookingId,
          seats: bookedSeats,
          totalPrice: 25000,
          createdAt: new Date('2030-06-01T10:00:00.000Z'),
        },
      ],
    });

    await insertIfMissing(ShowingModel, SHOWING_2, {
      film: new Types.ObjectId(FILM_INCEPTION),
      hall: new Types.ObjectId(HALL_BLUE),
      startsAt: new Date('2030-06-16T12:00:00.000Z'),
      price: 10000,
      seats: seatsForHall(4, 6, null, []),
      bookings: [],
    });

    await insertIfMissing(ShowingModel, SHOWING_3, {
      film: new Types.ObjectId(FILM_INTERSTELLAR),
      hall: new Types.ObjectId(HALL_RED),
      startsAt: new Date('2030-06-17T20:00:00.000Z'),
      price: 15000,
      seats: seatsForHall(5, 8, null, []),
      bookings: [],
    });

    await insertIfMissing(ShowingModel, SHOWING_4, {
      film: new Types.ObjectId(FILM_INTERSTELLAR),
      hall: new Types.ObjectId(HALL_BLUE),
      startsAt: new Date('2030-06-18T16:45:00.000Z'),
      price: 11000,
      seats: seatsForHall(4, 6, null, []),
      bookings: [],
    });

    console.log('Seed completed successfully');
  } finally {
    await mongoose.disconnect();
  }
}

seed().catch((error: unknown) => {
  console.error('Seed failed:', error);
  process.exitCode = 1;
});
