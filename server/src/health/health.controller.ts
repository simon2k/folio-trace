import { Controller, Get, Res, SetMetadata } from '@nestjs/common';
import type { Response } from 'express';
import { LedgerProbe } from '../ledger/ledger-probe';
import { HEALTH_HANDLER } from '../readiness/readiness.guard';
@Controller('health')
export class HealthController {
    constructor(private readonly probe: LedgerProbe) { }
    @Get('live')
    @SetMetadata(HEALTH_HANDLER, true)
    live() { return { status: 'alive' }; }
    @Get('ready')
    @SetMetadata(HEALTH_HANDLER, true)
    async ready(
    @Res()
    response: Response) {
        const result = await this.probe.check();
        if (!result.ready)
            response.locals.ledgerFailure = result.reason;
        response.status(result.ready ? 200 : 503).json({ status: result.ready ? 'ready' : 'not_ready' });
    }
}
