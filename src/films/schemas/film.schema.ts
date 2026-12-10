import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

@Schema({ collection: 'films', versionKey: false })
export class Film {
  @Prop({ required: true, type: String })
  title: string;

  @Prop({ required: true, type: Number })
  durationMinutes: number;

  @Prop({ required: true, type: Number })
  releaseYear: number;
}

export type FilmDocument = HydratedDocument<Film>;
export const FilmSchema = SchemaFactory.createForClass(Film);
