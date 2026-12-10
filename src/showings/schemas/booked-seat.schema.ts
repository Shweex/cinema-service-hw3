import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

@Schema({ _id: false, versionKey: false })
export class BookedSeat {
  @Prop({ required: true, type: Number })
  row: number;

  @Prop({ required: true, type: Number })
  seat: number;
}

export const BookedSeatSchema = SchemaFactory.createForClass(BookedSeat);
