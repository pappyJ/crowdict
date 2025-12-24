import { GetErrorCodesBySuffix, HTTP_STATUS_MAP } from '../error-codes/error-codes.constant';
import { ErrorCodeSuffix, ExternalServiceErrorSubCode } from '../error-codes/error-codes.enum';
import { BaseException, ErrorDetail } from './base.exception';

type ExternalServiceErrorsType = GetErrorCodesBySuffix<typeof ErrorCodeSuffix.EXTERNAL_SERVICE_ERROR>;

export class ExternalServiceException extends BaseException {
  constructor(
    code: ExternalServiceErrorsType,
    message: string = 'External service error',
    public readonly subCode: ExternalServiceErrorSubCode = ExternalServiceErrorSubCode.GENERIC,
    details?: ErrorDetail,
  ) {
    super(code, message, HTTP_STATUS_MAP[ErrorCodeSuffix.EXTERNAL_SERVICE_ERROR], details);
    Object.setPrototypeOf(this, ExternalServiceException.prototype);
  }

  // Override toProblemDetail to include the subCode in the response
  toProblemDetail(correlationId?: string) {
    const problem = super.toProblemDetail(correlationId);
    return {
      ...problem,
      code: `${problem.code}_${this.subCode}`,
    };
  }
}
