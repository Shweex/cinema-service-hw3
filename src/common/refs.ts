import { Types } from 'mongoose';
import { isObjectIdString } from './object-id';

export function isObjectIdValue(value: unknown): value is Types.ObjectId {
  return value instanceof Types.ObjectId;
}

export function documentId(value: unknown): string {
  if (isObjectIdString(value)) {
    return value;
  }
  if (isObjectIdValue(value)) {
    return value.toHexString();
  }
  if (value && typeof value === 'object' && '_id' in value) {
    return documentId((value as { _id: unknown })._id);
  }
  throw new Error('Expected an ObjectId or a document with _id');
}

export function readStringField(value: unknown, key: string): string {
  if (value && typeof value === 'object' && key in value) {
    const field = (value as Record<string, unknown>)[key];
    if (typeof field === 'string') {
      return field;
    }
  }
  return '';
}
