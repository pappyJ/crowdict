import { HttpException } from '@nestjs/common';
import { AllErrorCodes } from '../error-codes/error-codes.constant';

export interface ErrorDetail {
  validation?: {
    field?: string;
    message: string;
    hint?: string;
    meta?: Record<string, unknown>;
  }[];
  meta?: Record<string, unknown>;
  baseError?: Error;
}

export interface ProblemDetail {
  code: string;
  message: string;
  details?: ErrorDetail;
  statusCode: number;
  correlationId?: string;
}

export interface HttpProblemDetail {
  code: string;
  message: string;
  validation?: ErrorDetail['validation'];
  statusCode: number;
  correlationId?: string;
}

export abstract class BaseException extends HttpException {
  constructor(
    public readonly code: AllErrorCodes,
    public readonly message: string,
    public readonly statusCode: number,
    public readonly details?: ErrorDetail,
  ) {
    super(message, statusCode);
    Object.setPrototypeOf(this, BaseException.prototype);
  }

  toProblemDetail(correlationId?: string): ProblemDetail {
    return {
      code: this.code,
      message: this.message,
      details: this.details,
      statusCode: this.statusCode,
      correlationId,
    };
  }
  toHttpProblemDetail(correlationId?: string): HttpProblemDetail {
    return {
      code: this.code,
      message: this.message,
      validation: this.details?.validation,
      statusCode: this.statusCode,
      correlationId,
    };
  }
}
