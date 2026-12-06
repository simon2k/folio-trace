import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { loadConfig } from './config';

async function bootstrap() {
  const config = loadConfig();
  const app = await NestFactory.create(AppModule, { logger: false });
  app.enableShutdownHooks();
  await app.listen(config.port, '0.0.0.0');
}
void bootstrap().catch(() => {
  console.error(JSON.stringify({ event: 'startup_failed' }));
  process.exitCode = 1;
});
