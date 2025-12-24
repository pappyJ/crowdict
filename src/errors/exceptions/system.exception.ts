import { GetErrorCodeType, HTTP_STATUS_MAP, SystemErrorCodes } from '../error-codes/error-codes.constant';
import { ErrorCodeSuffix } from '../error-codes/error-codes.enum';
import { BaseException, ErrorDetail } from './base.exception';

export class SystemException extends BaseException {
  constructor(
    code: GetErrorCodeType<typeof SystemErrorCodes>,
    message: string = 'Internal server error',
    details?: ErrorDetail,
  ) {
    const suffix = code.split('_')[1] as ErrorCodeSuffix;
    const statusCode = HTTP_STATUS_MAP[suffix];
    super(code, message, statusCode, details);
    Object.setPrototypeOf(this, SystemException.prototype);
  }
}
