import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types } from 'mongoose';

@Schema({ _id: false, versionKey: false })
export class ShowingSeat {
  @Prop({ required: true, type: Number })
  row: number;

  @Prop({ required: true, type: Number })
  seat: number;

  @Prop({ type: Types.ObjectId, default: null })
  bookingId: Types.ObjectId | null;
}

export const ShowingSeatSchema = SchemaFactory.createForClass(ShowingSeat);
