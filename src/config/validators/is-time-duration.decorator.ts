/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call */
import {
  registerDecorator,
  ValidationArguments,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';
import ms from 'ms';
import type { StringValue } from 'ms';

@ValidatorConstraint({ async: false })
export class TimeDurationConstraint implements ValidatorConstraintInterface {
  validate(value: StringValue): boolean {
    if (typeof value !== 'string') {
      return false;
    }

    if (value.trim() === '') {
      return false;
    }

    try {
      const result = ms(value);
      return typeof result === 'number' && result > 0;
    } catch {
      return false;
    }
  }

  defaultMessage(args: ValidationArguments): string {
    return `${args.property} must be a valid time duration string (e.g., "1d", "7d", "30s", "5m")`;
  }
}

export function IsTimeDuration(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName,
      options: validationOptions,
      constraints: [],
      validator: TimeDurationConstraint,
    });
  };
}
