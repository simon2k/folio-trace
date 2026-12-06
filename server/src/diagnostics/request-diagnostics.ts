import { randomUUID } from 'node:crypto';
import type { Request, Response, NextFunction } from 'express';
export function requestDiagnostics(write: (line: string) => void) {
    return (req: Request, res: Response, next: NextFunction) => {
        const id = randomUUID();
        const start = performance.now();
        res.setHeader('x-request-id', id);
        res.once('finish', () => {
            const record = { requestId: id, route: typeof req.route?.path === 'string' ? req.route.path : 'unmatched', method: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS'].includes(req.method) ? req.method : 'OTHER', status: res.statusCode, durationMs: Math.round((performance.now() - start) * 100) / 100, ...(res.locals.ledgerFailure ? { failure: res.locals.ledgerFailure } : {}) };
            write(JSON.stringify(record));
        });
        next();
    };
}
