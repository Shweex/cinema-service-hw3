import { BadRequestException, PipeTransform } from '@nestjs/common';
import {
  registerDecorator,
  type ValidationOptions,
} from 'class-validator';

export const OBJECT_ID_PATTERN = /^[a-fA-F0-9]{24}$/;

export const OBJECT_ID_DESCRIPTION =
  'MongoDB ObjectId: 24 hexadecimal characters. The response field is a string named id.';

export function isObjectIdString(value: unknown): value is string {
  return typeof value === 'string' && OBJECT_ID_PATTERN.test(value);
}

export function objectIdMessage(field: string): string {
  return `${field} must be a valid ObjectId (24 hexadecimal characters)`;
}

export class ParseObjectIdPipe implements PipeTransform<string, string> {
  transform(value: string): string {
    if (!isObjectIdString(value)) {
      throw new BadRequestException(objectIdMessage('id'));
    }
    return value;
  }
}

export function IsObjectId(validationOptions?: ValidationOptions) {
  return (object: object, propertyName: string): void => {
    registerDecorator({
      name: 'isObjectId',
      target: object.constructor,
      propertyName,
      options: {
        message: objectIdMessage(propertyName),
        ...validationOptions,
      },
      validator: {
        validate: (value: unknown) => isObjectIdString(value),
      },
    });
  };
}
