import { corsOptions } from '@common/constants/cors-options';
import { CustomValidationPipe } from '@common/pipes/custom-validation.pipe';
import { ConfigKey, ConfigService } from '@config';
import { CorrelationMiddleware, GlobalExceptionFilter } from '@errors';
import { LoggerService } from '@logger';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { useContainer } from 'class-validator';
import { NextFunction, Request, Response } from 'express';
import helmet from 'helmet';
import 'reflect-metadata';
import { AppModule } from './app.module';

async function bootstrap() {
  // Create logger instance
  const logger = new LoggerService();

  // Pass logger to NestFactory.create
  const app = await NestFactory.create(AppModule, {});

  // Security middleware
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'", 'https://cdn.jsdelivr.net'],
          styleSrc: ["'self'", "'unsafe-inline'", 'https://cdn.jsdelivr.net'],
          imgSrc: ["'self'", 'data:', 'https:'],
          connectSrc: ["'self'"],
          fontSrc: ["'self'", 'data:', 'https://cdn.jsdelivr.net'],
          workerSrc: ["'self'", 'blob:'],
        },
      },
    }),
  );

  // Allow CORS
  app.enableCors(corsOptions);

  // Apply correlation middleware globally
  const correlationMiddleware = new CorrelationMiddleware();
  app.use((req: Request, res: Response, next: NextFunction) => correlationMiddleware.use(req, res, next));

  app.useGlobalFilters(new GlobalExceptionFilter(logger));

  const configService = app.get(ConfigService);

  // Get API prefix from config
  const apiPrefix = configService.get(ConfigKey.API_PREFIX);

  app.setGlobalPrefix(apiPrefix);

  // Enable class-validator DI and global validation
  useContainer(app.select(AppModule), { fallbackOnErrors: true });
  app.useGlobalPipes(new CustomValidationPipe());

  // Setup Swagger
  const config = new DocumentBuilder()
    .setTitle('CROWDICT API')
    .setDescription('CROWDICT Backend API documentation')
    .setVersion('1.0')
    .addBearerAuth({ type: 'http' }, 'jwt')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup(`${apiPrefix}/docs`, app, document, {
    swaggerOptions: { persistAuthorization: true },
  });

  const port = configService.get(ConfigKey.PORT);

  await app.listen(port);
  logger.log(`CROWDICT Backend is running on: ${await app.getUrl()}`);
}

void bootstrap();
