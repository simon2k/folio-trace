import { CanActivate, ExecutionContext, Injectable, ServiceUnavailableException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { LedgerProbe } from '../ledger/ledger-probe';
export const HEALTH_HANDLER = 'foliotrace.health-handler';
@Injectable()
export class ReadinessGuard implements CanActivate {
    constructor(private readonly probe: LedgerProbe, private readonly reflector: Reflector) { }
    async canActivate(context: ExecutionContext): Promise<boolean> {
        if (this.reflector.get<boolean>(HEALTH_HANDLER, context.getHandler()))
            return true;
        const result = await this.probe.check();
        if (!result.ready) {
            context.switchToHttp().getResponse().locals.ledgerFailure = result.reason;
            throw new ServiceUnavailableException({ status: 'not_ready' });
        }
        return true;
    }
}
