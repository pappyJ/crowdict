import { GetErrorCodesBySuffix, HTTP_STATUS_MAP } from '../error-codes/error-codes.constant';
import { ErrorCodeSuffix } from '../error-codes/error-codes.enum';
import { BaseException, ErrorDetail } from './base.exception';

type ValidationErrorsType = GetErrorCodesBySuffix<typeof ErrorCodeSuffix.VALIDATION_FAILED>;

export class ValidationException extends BaseException {
  constructor(code: ValidationErrorsType, message: string = 'Validation failed', details?: ErrorDetail) {
    super(code, message, HTTP_STATUS_MAP[ErrorCodeSuffix.VALIDATION_FAILED], details);
    Object.setPrototypeOf(this, ValidationException.prototype);
  }
}
