import { Global, Module } from '@nestjs/common';
import { ILoggerService } from './interfaces/logger.interface';
import { LoggerService } from './logger.service';

@Global()
@Module({
  providers: [
    {
      provide: ILoggerService,
      useClass: LoggerService,
    },
    LoggerService,
  ],
  exports: [ILoggerService, LoggerService],
})
export class LoggerModule {}
