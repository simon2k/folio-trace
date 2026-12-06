import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, lstat, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { initializeEnvironment } from './init-workflow-environment.mjs';
test('creates private distinct local credentials and refuses to replace them', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'f02-env-'));
    try {
        const path = join(dir, '.env');
        await initializeEnvironment(path);
        const contents = await readFile(path, 'utf8');
        const secrets = [...contents.matchAll(/PASSWORD=([a-f0-9]{64})/g)].map((m) => m[1]);
        assert.equal(secrets.length, 2);
        assert.equal(new Set(secrets).size, 2);
        assert.equal((await lstat(path)).mode & 0o777, 0o600);
        await assert.rejects(initializeEnvironment(path), { code: 'EEXIST' });
        assert.equal(await readFile(path, 'utf8'), contents);
    }
    finally {
        await rm(dir, { recursive: true, force: true });
    }
});
test('default Compose startup provisions safely without optional tools or ledger ports', async () => {
    const { execFileSync } = await import('node:child_process');
    const dir = await mkdtemp(join(tmpdir(), 'f02-compose-'));
    try {
        const env = join(dir, '.env');
        await initializeEnvironment(env);
        const model = JSON.parse(execFileSync('docker', ['compose', '--env-file', env, 'config', '--format', 'json'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }));
        const { ledger, api, frontend, 'ledger-provision': provision } = model.services;
        assert.equal(provision.profiles, undefined);
        assert.equal(api.depends_on['ledger-provision'].condition, 'service_completed_successfully');
        assert.equal(ledger.ports, undefined);
        assert.equal(model.networks.ledger.internal, true);
        assert.match(ledger.image, /1\.12\.2@sha256:[a-f0-9]{64}$/);
        assert.equal(ledger.environment.IMMUDB_SYNCED, 'true');
        assert.equal(ledger.environment.IMMUDB_AUTH, 'true');
        assert.equal(ledger.environment.IMMUDB_DEVMODE, 'false');
        assert.equal(api.environment.IMMUDB_ADMIN_PASSWORD, undefined);
        for (const service of [api, frontend])
            for (const port of service.ports)
                assert.equal(port.host_ip, '127.0.0.1');
        assert.equal(model.services['ledger-tools'], undefined);
    }
    finally {
        await rm(dir, { recursive: true, force: true });
    }
});
test('orchestrator rejects invalid modes and never forwards ambient Compose overrides', async () => {
    const { parseMode, isolatedEnvironment, createProjectName } = await import('./verify-workflow-environment.mjs');
    assert.equal(parseMode(['readiness']), 'readiness');
    for (const args of [[], ['readiness', 'extra'], [';rm'], ['foliotrace-local']])
        assert.throws(() => parseMode(args));
    const env = isolatedEnvironment({ PATH: '/bin', COMPOSE_FILE: 'bad', LEDGER_PROBE_PASSWORD: 'secret', IMMUDB_ADMIN_PASSWORD: 'secret', API_PORT: '1' });
    assert.deepEqual(env, { PATH: '/bin' });
    assert.match(createProjectName(), /^f02-test-[a-f0-9-]+$/);
});
test('orchestration propagates timeout/nonzero and refuses existing resources', async () => {
    const { execute, assertUnusedProject, createProjectName } = await import('./verify-workflow-environment.mjs');
    assert.throws(() => execute(['compose', 'up'], {}, () => ({ status: 1, stdout: '', stderr: 'PRIVATE_SECRET' })), /failed/);
    assert.throws(() => execute(['compose', 'up'], {}, () => ({ status: null, error: { code: 'ETIMEDOUT' } })), /ETIMEDOUT/);
    await assert.rejects(assertUnusedProject('foliotrace-local', () => ''), /non-disposable/);
    await assert.rejects(assertUnusedProject(createProjectName(), () => 'existing'), /existing/);
    let calls = 0;
    await assertUnusedProject(createProjectName(), () => { calls++; return ''; });
    assert.equal(calls, 3);
});
test('verification fixture receives the same nonprivileged configuration as the real API', async () => {
    const { execFileSync } = await import('node:child_process');
    const dir = await mkdtemp(join(tmpdir(), 'f02-override-'));
    try {
        const env = join(dir, '.env');
        await initializeEnvironment(env);
        const { appendFile } = await import('node:fs/promises');
        await appendFile(env, `LEDGER_WRITER_PASSWORD=${'b'.repeat(64)}\n`);
        const model = JSON.parse(execFileSync('docker', ['compose', '--env-file', env, '-f', 'compose.yaml', '-f', 'compose.verify.yaml', 'config', '--format', 'json'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }));
        assert.equal(JSON.stringify(model.services['fixture-api'].environment) === JSON.stringify(model.services.api.environment), true, 'fixture/API configuration mismatch');
        assert.equal(model.services['fixture-api'].depends_on['ledger-provision'].condition, 'service_completed_successfully');
    }
    finally {
        await rm(dir, { recursive: true, force: true });
    }
});
test('latest evidence invalidates old success before work and records failure', async () => {
    const { withEvidence } = await import('./verify-workflow-environment.mjs');
    const directory = await mkdtemp(join(tmpdir(), 'f02-evidence-'));
    try {
        const success = await withEvidence('readiness', async () => ({ inputFingerprint: 'same' }), directory);
        assert.equal(success.result, 'passed');
        await assert.rejects(withEvidence('readiness', async () => {
            const running = JSON.parse(await readFile(join(directory, 'readiness.json'), 'utf8'));
            assert.equal(running.result, 'running');
            assert.notEqual(running.runId, success.runId);
            throw new Error('simulated cleanup failure');
        }, directory));
        const failed = JSON.parse(await readFile(join(directory, 'readiness.json'), 'utf8'));
        assert.equal(failed.result, 'failed');
        assert.ok(failed.finishedAt);
        assert.notEqual(failed.runId, success.runId);
    }
    finally {
        await rm(directory, { recursive: true, force: true });
    }
});
test('HTTP deadline includes stalled response body consumption', async () => {
    const { readHttp } = await import('./verify-workflow-environment.mjs');
    const { createServer } = await import('node:http');
    const server = createServer((_req, res) => { res.writeHead(200); res.write('{'); });
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    try {
        await assert.rejects(readHttp(`http://127.0.0.1:${server.address().port}`, 30));
    }
    finally {
        server.closeAllConnections();
        await new Promise(resolve => server.close(resolve));
    }
});
