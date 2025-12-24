import { Injectable, NestMiddleware } from '@nestjs/common';
import { AsyncLocalStorage } from 'async_hooks';
import { NextFunction, Request, Response } from 'express';
import { v4 as uuidv4, validate as uuidValidate } from 'uuid';

/**
 * Header name for correlation ID
 */
export const CORRELATION_ID_HEADER = 'x-correlation-id';

/**
 * Storage for correlation context
 */
export const correlationStorage = new AsyncLocalStorage<Map<string, any>>();

/**
 * Middleware that handles correlation IDs for request tracing
 */
@Injectable()
export class CorrelationMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction): void {
    // Use incoming header if valid, otherwise generate a new UUID
    let correlationId = req.headers[CORRELATION_ID_HEADER] as string;
    if (!correlationId || !uuidValidate(correlationId)) {
      correlationId = uuidv4();
    }

    // Set correlation ID on request & response
    req['correlationId'] = correlationId;
    res.setHeader(CORRELATION_ID_HEADER, correlationId);

    // Store in AsyncLocalStorage for lifecycle access
    const store = new Map<string, any>();
    store.set('correlationId', correlationId);

    correlationStorage.run(store, next);
  }
}

/**
 * Get the current correlation ID from the async local storage
 * @returns The correlation ID or 'unknown' if not available
 */
export function getCorrelationId(): string {
  return (correlationStorage.getStore()?.get('correlationId') as string) || 'unknown';
}
