import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types } from 'mongoose';
import { BookedSeat, BookedSeatSchema } from './booked-seat.schema';

@Schema({ versionKey: false })
export class ShowingBooking {
  @Prop({ type: Types.ObjectId, required: true })
  _id: Types.ObjectId;

  @Prop({ type: [BookedSeatSchema], required: true })
  seats: BookedSeat[];

  @Prop({ required: true, type: Number })
  totalPrice: number;

  @Prop({ required: true, type: Date })
  createdAt: Date;
}

export const ShowingBookingSchema = SchemaFactory.createForClass(ShowingBooking);
