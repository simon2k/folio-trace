import type { EnvironmentConfig } from '../config';
export type ProbeResult = {
    ready: true;
} | {
    ready: false;
    reason: 'timeout' | 'unavailable' | 'invalid_response' | 'authentication';
};
class ProbeFailure extends Error {
    constructor(readonly reason: Exclude<ProbeResult, {
        ready: true;
    }>['reason']) { super(reason); }
}
export class LedgerProbe {
    constructor(private readonly config: Readonly<EnvironmentConfig>, private readonly timeoutMs = 2000) { }
    async check(): Promise<ProbeResult> {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), this.timeoutMs);
        try {
            const request = async (path: string, token?: string, body?: unknown): Promise<Record<string, unknown>> => {
                const response = await fetch(this.config.ledgerUrl + path, {
                    method: body === undefined ? 'GET' : 'POST', redirect: 'error', signal: controller.signal,
                    headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) },
                    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
                });
                if (!response.ok) {
                    await response.body?.cancel();
                    throw new ProbeFailure([401, 403].includes(response.status) ? 'authentication' : 'unavailable');
                }
                const reader = response.body?.getReader();
                if (!reader)
                    throw new ProbeFailure('invalid_response');
                const chunks: Uint8Array[] = [];
                let size = 0;
                while (true) {
                    const { value, done } = await reader.read();
                    if (done)
                        break;
                    size += value.byteLength;
                    if (size > 8192) {
                        await reader.cancel();
                        throw new ProbeFailure('invalid_response');
                    }
                    chunks.push(value);
                }
                let result: unknown;
                try {
                    result = JSON.parse(Buffer.concat(chunks).toString('utf8'));
                }
                catch {
                    throw new ProbeFailure('invalid_response');
                }
                if (!result || typeof result !== 'object' || Array.isArray(result))
                    throw new ProbeFailure('invalid_response');
                return result as Record<string, unknown>;
            };
            const tokenOf = (value: Record<string, unknown>): string => {
                if (typeof value.token !== 'string' || value.token.length < 1 || value.token.length > 4096 || /[\r\n]/.test(value.token))
                    throw new ProbeFailure('invalid_response');
                return value.token;
            };
            const login = await request('/api/login', undefined, { user: Buffer.from(this.config.username).toString('base64'), password: Buffer.from(this.config.password).toString('base64') });
            const selected = await request(`/api/db/use/${encodeURIComponent(this.config.database)}`, tokenOf(login));
            const state = await request('/api/db/state', tokenOf(selected));
            const tx = state.txId ?? '0';
            const hash = state.txHash ?? '';
            if (state.db !== this.config.database || typeof tx !== 'string' || !/^(0|[1-9][0-9]*)$/.test(tx) || BigInt(tx) > 18446744073709551615n || typeof hash !== 'string')
                throw new ProbeFailure('invalid_response');
            const bytes = Buffer.from(hash, 'base64');
            if (bytes.toString('base64') !== hash || (tx === '0' ? ![0, 32].includes(bytes.length) : bytes.length !== 32))
                throw new ProbeFailure('invalid_response');
            return { ready: true };
        }
        catch (error) {
            return { ready: false, reason: controller.signal.aborted ? 'timeout' : error instanceof ProbeFailure ? error.reason : 'unavailable' };
        }
        finally {
            clearTimeout(timeout);
        }
    }
}
