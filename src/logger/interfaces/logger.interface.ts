import { LoggerService as NestLoggerService } from '@nestjs/common';
export abstract class ILoggerService implements NestLoggerService {
  abstract log(message: string, meta?: Record<string, any>): void;
  abstract info(message: string, meta?: Record<string, any>): void;
  abstract error(message: string, meta?: Record<string, any>): void;
  abstract warn(message: string, meta?: Record<string, any>): void;
  abstract debug(message: string, meta?: Record<string, any>): void;
  abstract verbose(message: string, meta?: Record<string, any>): void;
}
