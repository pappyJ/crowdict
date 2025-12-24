import { LoggerModule } from '@app/logger';
import { ConfigModule, ConfigService } from '@config';
import { Global, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DataSourceOptions } from 'typeorm';
import { GetDatabaseConfig } from './database.config';
import { DBTransactionService } from './utils/db.transaction.service';
import { DatabaseHealthCheck } from './utils/health-check';

@Global()
@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        return GetDatabaseConfig(configService) as DataSourceOptions;
      },
    }),
    LoggerModule,
  ],
  providers: [DatabaseHealthCheck, DBTransactionService],
  exports: [TypeOrmModule, DatabaseHealthCheck, DBTransactionService],
})
export class DatabaseModule {}
