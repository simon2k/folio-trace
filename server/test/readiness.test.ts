import 'reflect-metadata';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { Controller, Get } from '@nestjs/common';
import { LedgerProbe } from '../src/ledger/ledger-probe';
import { createApplication } from '../src/app.module';
const config = { ledgerUrl: 'http://127.0.0.1:1', database: 'foliotrace', username: 'probe', password: 'a'.repeat(64), port: 3001 };
async function ledger(mode: {
    value: string;
}) {
    const server = createServer(async (req, res) => {
        if (mode.value === 'stall')
            return;
        if (mode.value === 'denied') {
            res.writeHead(401).end();
            return;
        }
        if (req.url === '/api/login') {
            let body = '';
            for await (const chunk of req)
                body += chunk;
            assert.equal(JSON.parse(body).user, Buffer.from('probe').toString('base64'));
            res.end(JSON.stringify({ token: 'login-token' }));
            return;
        }
        if (req.url === '/api/db/use/foliotrace') {
            assert.equal(req.headers.authorization, 'Bearer login-token');
            res.end(JSON.stringify({ token: 'db-token' }));
            return;
        }
        assert.equal(req.headers.authorization, 'Bearer db-token');
        if (mode.value === 'malformed') {
            res.end('{');
            return;
        }
        if (mode.value === 'oversize') {
            res.end('x'.repeat(20000));
            return;
        }
        res.end(JSON.stringify({ db: mode.value === 'wrong-db' ? 'other' : 'foliotrace', txId: '18446744073709551615', txHash: Buffer.alloc(32, 1).toString('base64') }));
    });
    await new Promise<void>(r => server.listen(0, '127.0.0.1', r));
    const address = server.address();
    assert.ok(address && typeof address !== 'string');
    return { url: `http://127.0.0.1:${address.port}`, close: async () => { server.closeAllConnections(); await new Promise<void>(r => server.close(() => r())); } };
}
test('probe rechecks actual configured database and fails closed on bad responses', async () => {
    const mode = { value: 'ready' };
    const fake = await ledger(mode);
    try {
        const probe = new LedgerProbe({ ...config, ledgerUrl: fake.url }, 100);
        assert.equal((await probe.check()).ready, true);
        for (const value of ['denied', 'wrong-db', 'malformed', 'oversize', 'stall']) {
            mode.value = value;
            assert.equal((await probe.check()).ready, false, value);
        }
        mode.value = 'ready';
        assert.equal((await probe.check()).ready, true);
    }
    finally {
        await fake.close();
    }
});
test('global guard blocks handler execution, recovers, and never exempts a URL prefix', async () => {
    const mode = { value: 'denied' };
    const fake = await ledger(mode);
    let invocations = 0;
    @Controller()
    class Sentinel {
        @Get('__test/protected')
        protected() { invocations++; return { invocations }; }
        @Get('health/not-public')
        misleading() { invocations++; return { invocations }; }
    }
    const app = await createApplication({ ...config, ledgerUrl: fake.url }, [Sentinel], () => { });
    await app.listen(0, '127.0.0.1');
    const url = await app.getUrl();
    try {
        assert.equal((await fetch(`${url}/health/live`)).status, 200);
        assert.equal((await fetch(`${url}/health/ready`)).status, 503);
        for (const failure of ['denied', 'wrong-db', 'malformed', 'oversize', 'stall']) {
            mode.value = failure;
            for (const path of ['/__test/protected', '/health/not-public'])
                assert.equal((await fetch(url + path)).status, 503, failure);
            assert.equal(invocations, 0, `${failure} invoked a guarded handler`);
        }
        mode.value = 'ready';
        assert.equal((await fetch(`${url}/health/ready`)).status, 200);
        assert.equal((await fetch(`${url}/__test/protected`)).status, 200);
        assert.equal(invocations, 1);
        mode.value = 'denied';
        assert.equal((await fetch(`${url}/__test/protected`)).status, 503);
        assert.equal(invocations, 1);
    }
    finally {
        await app.close();
        await fake.close();
    }
});
