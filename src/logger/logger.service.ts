import { getCorrelationId } from '@errors';
import { Injectable } from '@nestjs/common';
import chalk from 'chalk';
import * as winston from 'winston';
import { ILoggerService } from './interfaces/logger.interface';

@Injectable()
export class LoggerService implements ILoggerService {
  private logger: winston.Logger;

  constructor() {
    // Define color theme
    const colors = {
      error: 'red',
      warn: 'yellow',
      log: 'white',
      info: 'green',
      debug: 'blue',
      verbose: 'cyan',
    };

    // Add colors to winston
    winston.addColors(colors);

    this.logger = winston.createLogger({
      level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
      format: winston.format.combine(winston.format.timestamp(), winston.format.ms(), winston.format.json()),
      defaultMeta: { service: 'fsp-api' },
      transports: [
        new winston.transports.Console({
          format: winston.format.combine(
            winston.format.colorize(), // This enables colors for the level
            winston.format.printf(
              ({
                level,
                message,
                timestamp,
                correlationId,
                ...meta
              }: {
                level: string;
                message: string;
                timestamp: string;
                correlationId: string;
                meta: Record<string, any>;
              }) => {
                // Get the color function based on the log level
                const levelColor = level.includes('error')
                  ? 'red'
                  : level.includes('warn')
                    ? 'yellow'
                    : level.includes('info')
                      ? 'green'
                      : level.includes('log')
                        ? 'white'
                        : level.includes('verbose')
                          ? 'cyan'
                          : level.includes('debug')
                            ? 'blue'
                            : 'white';

                // Apply colors to different parts of the log
                const coloredTimestamp = chalk.white(timestamp);
                const coloredCorrelationId = chalk.cyan(correlationId || 'unknown');
                const coloredMessage = chalk[levelColor](message);

                const metaStr = Object.keys(meta).length ? ` ${chalk[levelColor](JSON.stringify(meta))}` : '';

                return `${coloredTimestamp} [${level}] [${coloredCorrelationId}] ${coloredMessage}${metaStr}`;
              },
            ),
          ),
        }),
      ],
    });
  }

  private enrichMeta(meta?: Record<string, any>) {
    const correlationId = (meta?.correlationId as string) || getCorrelationId();
    return { ...meta, correlationId };
  }

  log(message: string, meta?: Record<string, any>): void {
    this.logger.info(message, this.enrichMeta(meta));
  }

  info(message: string, meta?: Record<string, any>): void {
    this.logger.info(message, this.enrichMeta(meta));
  }

  error(message: string, meta?: Record<string, any>): void {
    this.logger.error(message, this.enrichMeta(meta));
  }

  warn(message: string, meta?: Record<string, any>): void {
    this.logger.warn(message, this.enrichMeta(meta));
  }

  debug(message: string, meta?: Record<string, any>): void {
    this.logger.debug(message, this.enrichMeta(meta));
  }

  verbose(message: string, meta?: Record<string, any>): void {
    this.logger.verbose(message, this.enrichMeta(meta));
  }
}
