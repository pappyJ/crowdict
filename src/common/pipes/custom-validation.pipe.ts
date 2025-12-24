import { SystemErrorCodes } from '@errors/error-codes';
import { ValidationException } from '@errors/exceptions';
import { ValidationError, ValidationPipe } from '@nestjs/common';

export class CustomValidationPipe extends ValidationPipe {
  constructor() {
    super({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
      exceptionFactory: (validationErrors: ValidationError[]) => {
        const errors = this._formatErrors(validationErrors);
        return new ValidationException(SystemErrorCodes.VALIDATION_FAILED, errors.join(' '));
      },
    });
  }

  private _formatErrors(errors: ValidationError[]): string[] {
    return errors.flatMap((error) => {
      if (error.children && error.children.length > 0) {
        return this._formatErrors(error.children);
      }

      return Object.values(error.constraints || {}).map((message) => {
        return `${error.property}: ${message}`;
      });
    });
  }
}
