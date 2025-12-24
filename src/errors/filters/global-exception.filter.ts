import { ErrorCodeSuffix } from '@errors/error-codes/error-codes.enum';
import { ILoggerService } from '@logger';
import { ArgumentsHost, Catch, ExceptionFilter, NotFoundException } from '@nestjs/common';
import { Request, Response } from 'express';
import { SystemErrorCodes } from '../error-codes/error-codes.constant';
import { BaseException, ProblemDetail } from '../exceptions/base.exception';
import { ExternalServiceException } from '../exceptions/external-service.exception';
import { SystemException } from '../exceptions/system.exception';
import { getCorrelationId } from '../middleware/correlation.middleware';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  constructor(private readonly logger: ILoggerService) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    const correlationId = getCorrelationId();
    const path = request.url;

    // Transform the exception to a BaseException
    const baseException = this.normalizeException(exception);

    // Get the problem detail representation
    const problemDetail = baseException.toHttpProblemDetail(correlationId);

    // Log the error
    this.logError(baseException, { ...problemDetail, path });

    // Send the response
    response.status(baseException.statusCode).json({
      ...problemDetail,
      path,
    });
  }

  private normalizeException(exception: unknown): BaseException {
    // Handle ExternalService Exception
    if (exception instanceof ExternalServiceException) {
      this.logError(exception, { ...exception.toHttpProblemDetail() });
      return new SystemException(SystemErrorCodes.INTERNAL_SERVER_ERROR, 'Something went wrong');
    }

    // Return if already a BaseException
    if (exception instanceof BaseException) {
      if (exception.code.endsWith(ErrorCodeSuffix.INTERNAL_SERVER_ERROR)) {
        this.logError(exception, { ...exception.toProblemDetail() });
      }
      return exception;
    }

    // Determine error code based on exception type
    const errorCode =
      exception instanceof NotFoundException
        ? SystemErrorCodes.RESOURCE_NOT_FOUND
        : SystemErrorCodes.INTERNAL_SERVER_ERROR;

    // For unknown errors, create a system exception with appropriate message
    const error = exception as Error;
    const errorMessage = error?.message || 'Something went wrong';

    return new SystemException(errorCode, errorMessage);
  }

  private logError(baseException: BaseException, problemDetail: ProblemDetail & { path?: string }): void {
    const meta = {
      code: baseException.code,
      statusCode: baseException.statusCode,
      path: problemDetail.path,
      details: problemDetail.details,
    };

    this.logger.error(`[ERROR] ${baseException.message}`, meta);
  }
}
