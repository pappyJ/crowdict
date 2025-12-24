import { GetErrorCodeType, AuthErrorCodes, HTTP_STATUS_MAP } from '../error-codes/error-codes.constant';
import { ErrorCodeSuffix } from '../error-codes/error-codes.enum';
import { BaseException, ErrorDetail } from './base.exception';

export class AuthException extends BaseException {
  constructor(code: GetErrorCodeType<typeof AuthErrorCodes>, message: string, details?: ErrorDetail) {
    const suffix = code.split('_')[1] as ErrorCodeSuffix;
    const statusCode = HTTP_STATUS_MAP[suffix];
    super(code, message, statusCode, details);
    Object.setPrototypeOf(this, AuthException.prototype);
  }
}
