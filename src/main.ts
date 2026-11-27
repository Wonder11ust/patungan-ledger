import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule, ObserveInstrument } from './app.module.js';
import { PgErrorFilter } from './common/pg-error.filter.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    instrument: ObserveInstrument,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // buang field yang tidak ada di DTO
      forbidNonWhitelisted: true, // ...atau tolak sekalian
      transform: true, // body → instance DTO (default value ikut terisi)
    }),
  );
  app.useGlobalFilters(new PgErrorFilter());
  app.enableShutdownHooks(); // supaya pool koneksi DB ditutup dengan rapi

  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
