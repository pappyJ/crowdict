import { ConfigService } from '@config';
import { ConfigService as NestConfigService } from '@nestjs/config';
import { DataSourceOptions, DataSource as TypeOrmDataSource } from 'typeorm';
import { GetDatabaseConfig } from '../database.config';

// instantiate config service with Nest's ConfigService wrapper
const configService = new ConfigService(new NestConfigService());

// create DataSource instance with options from your GetDatabaseConfig function
const DataSource = new TypeOrmDataSource(GetDatabaseConfig(configService) as DataSourceOptions);

export default DataSource;
