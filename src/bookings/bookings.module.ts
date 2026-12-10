import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { HallsModule } from '../halls/halls.module';
import { Showing, ShowingSchema } from '../showings/schemas/showing.schema';
import { BookingsController } from './bookings.controller';
import { BookingsService } from './bookings.service';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Showing.name, schema: ShowingSchema }]),
    HallsModule,
  ],
  controllers: [BookingsController],
  providers: [BookingsService],
  exports: [BookingsService],
})
export class BookingsModule {}
