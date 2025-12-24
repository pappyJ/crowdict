import { GetErrorCodesBySuffix, HTTP_STATUS_MAP } from '../error-codes/error-codes.constant';
import { DomainErrorCodeSuffix } from '../error-codes/error-codes.enum';
import { BaseException, ErrorDetail } from './base.exception';

// Create a type that only includes domain error codes
type DomainErrorSuffix = (typeof DomainErrorCodeSuffix)[keyof typeof DomainErrorCodeSuffix];

// Create a type that only includes domain error codes
type DomainServiceErrorType = GetErrorCodesBySuffix<DomainErrorSuffix>;

export class DomainException extends BaseException {
  constructor(code: DomainServiceErrorType, message: string, details?: ErrorDetail) {
    const suffix = code.split('_')[1] as DomainErrorSuffix;
    const statusCode = HTTP_STATUS_MAP[suffix];
    super(code, message, statusCode, details);
    Object.setPrototypeOf(this, DomainException.prototype);
  }
}
