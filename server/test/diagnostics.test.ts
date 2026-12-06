import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createApplication } from '../src/app.module';
test('diagnostics never record request secrets, raw URLs or upstream error details', async () => {
    const lines: string[] = [];
    const app = await createApplication({ ledgerUrl: 'http://127.0.0.1:1', database: 'private_database', username: 'private_user', password: 'a'.repeat(64), port: 3001 }, [], line => lines.push(line));
    await app.listen(0, '127.0.0.1');
    const url = await app.getUrl();
    try {
        const response = await fetch(url + '/health/ready?token=SECRET_QUERY', { headers: { authorization: 'Bearer SECRET_HEADER', 'x-request-id': 'SECRET_ID' } });
        assert.equal(response.status, 503);
        assert.notEqual(response.headers.get('x-request-id'), 'SECRET_ID');
        await response.text();
        assert.equal(lines.length, 1);
        const record = JSON.parse(lines[0]);
        assert.equal(record.status, 503);
        assert.ok(record.durationMs >= 0);
        for (const secret of ['SECRET_QUERY', 'SECRET_HEADER', 'SECRET_ID', 'private_database', 'private_user', '127.0.0.1:1', 'aaaaaa'])
            assert.ok(!lines.join('').includes(secret));
    }
    finally {
        await app.close();
    }
});
