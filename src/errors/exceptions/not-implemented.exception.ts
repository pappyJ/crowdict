import { HTTP_STATUS_MAP, SystemErrorCodes } from '../error-codes/error-codes.constant';
import { ErrorCodeSuffix } from '../error-codes/error-codes.enum';
import { BaseException, ErrorDetail } from './base.exception';

export class NotImplementedException extends BaseException {
  constructor(message: string = 'Not implemented', details?: ErrorDetail) {
    super(
      SystemErrorCodes.NOT_IMPLEMENTED,
      message,
      HTTP_STATUS_MAP[ErrorCodeSuffix.NOT_IMPLEMENTED],
      details,
    );
    Object.setPrototypeOf(this, NotImplementedException.prototype);
  }
}
