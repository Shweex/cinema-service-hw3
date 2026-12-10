import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

@Schema({ collection: 'halls', versionKey: false })
export class Hall {
  @Prop({ required: true, unique: true, type: String })
  name: string;

  @Prop({ required: true, type: Number })
  rows: number;

  @Prop({ required: true, type: Number })
  seatsPerRow: number;
}

export type HallDocument = HydratedDocument<Hall>;
export const HallSchema = SchemaFactory.createForClass(Hall);
