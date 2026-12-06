import 'reflect-metadata';
import { Module, type Type } from '@nestjs/common';
import { APP_GUARD, NestFactory } from '@nestjs/core';
import type { EnvironmentConfig } from './config';
import { LedgerProbe } from './ledger/ledger-probe';
import { HealthController } from './health/health.controller';
import { ReadinessGuard } from './readiness/readiness.guard';
import { requestDiagnostics } from './diagnostics/request-diagnostics';
@Module({})
export class AppModule {
}
export async function createApplication(config: Readonly<EnvironmentConfig>, testControllers: Type[] = [], write: (line: string) => void = console.log) {
    const app = await NestFactory.create({ module: AppModule, controllers: [HealthController, ...testControllers], providers: [{ provide: LedgerProbe, useFactory: () => new LedgerProbe(config) }, { provide: APP_GUARD, useClass: ReadinessGuard }] }, { logger: false });
    app.use(requestDiagnostics(write));
    return app;
}
