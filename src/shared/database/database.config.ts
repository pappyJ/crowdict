import { ConfigService } from '@config';
import { ConfigKey } from '@config/config.enum';
import { SnakeNamingStrategy } from './strategies/naming.strategy';

// Helper function to convert string environment variables to boolean
const stringToBoolean = (value: string | boolean): boolean => {
  if (typeof value === 'boolean') return value;
  if (typeof value === 'string') {
    return value.toLowerCase() === 'true';
  }
  return false;
};

export const GetDatabaseConfig = (configService: ConfigService) => {
  const databaseUrl = configService.get(ConfigKey.DB_URL);
  const dbSync = stringToBoolean(configService.get(ConfigKey.DB_SYNC));
  const dbSsl = stringToBoolean(configService.get(ConfigKey.DB_SSL));
  const dbLog = stringToBoolean(configService.get(ConfigKey.DB_LOG));

  return {
    type: 'postgres',
    url: databaseUrl,
    namingStrategy: new SnakeNamingStrategy(),
    autoLoadEntities: true,
    entities: [__dirname + '/entities/**/*{.ts,.js}'],
    migrations: [__dirname + '/migrations/**/*{.ts,.js}'],
    synchronize: dbSync, // Only in development
    logging: dbLog,
    ssl: dbSsl ? { rejectUnauthorized: false } : false,
    // Connection pool settings to prevent "too many clients" error
    extra: {
      connectionLimit: 10,
      acquireTimeout: 60000,
      timeout: 60000,
    },
  };
};
