import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { ShowingBooking, ShowingBookingSchema } from './showing-booking.schema';
import { ShowingSeat, ShowingSeatSchema } from './showing-seat.schema';

/**
 * Seats and bookings are embedded so both changes of a booking are one
 * atomic update of this document. A multi-document transaction would need
 * a replica set; a single-document update does not.
 */
@Schema({ collection: 'showings', versionKey: false })
export class Showing {
  @Prop({ type: Types.ObjectId, ref: 'Film', required: true })
  film: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Hall', required: true })
  hall: Types.ObjectId;

  @Prop({ required: true, type: Date })
  startsAt: Date;

  @Prop({ required: true, type: Number })
  price: number;

  @Prop({ type: [ShowingSeatSchema], required: true })
  seats: ShowingSeat[];

  @Prop({ type: [ShowingBookingSchema], required: true, default: [] })
  bookings: ShowingBooking[];
}

export type ShowingDocument = HydratedDocument<Showing>;
export const ShowingSchema = SchemaFactory.createForClass(Showing);
