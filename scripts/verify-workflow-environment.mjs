import { randomUUID } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { mkdtemp, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
import { initializeEnvironment } from './init-workflow-environment.mjs';
export function parseMode(args) {
    if (args.length !== 1 || !['readiness', 'durability', 'upgrade', 'all'].includes(args[0]))
        throw new Error('Expected readiness, durability, upgrade or all');
    return args[0];
}
export function isolatedEnvironment(source = process.env) {
    return Object.fromEntries(Object.entries(source).filter(([key]) => !(/^(COMPOSE_|LEDGER_|IMMUDB_)/.test(key) || ['API_PORT', 'FRONTEND_PORT', 'NODE_TEST_CONTEXT'].includes(key))));
}
export function createProjectName() { return `f02-test-${randomUUID()}`; }
export function execute(args, options = {}, spawn = spawnSync) {
    const result = spawn('docker', args, { cwd: resolve('.'), env: isolatedEnvironment(), encoding: 'utf8', timeout: options.timeout ?? 120000, maxBuffer: 16 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'] });
    if (result.error || result.status !== 0)
        throw new Error(`Docker ${args[0]} failed (${result.error?.code ?? result.status ?? 'unknown'}); no success recorded`);
    return result.stdout.trim();
}
async function waitHttp(url, status) {
    const deadline = Date.now() + 30000;
    while (Date.now() < deadline) {
        try {
            const response = await fetch(url, { signal: AbortSignal.timeout(3000) });
            await response.arrayBuffer();
            if (response.status === status)
                return;
        }
        catch { }
        await new Promise(r => setTimeout(r, 200));
    }
    throw new Error(`Expected HTTP ${status} was not observed within the readiness deadline`);
}
export async function assertUnusedProject(project, docker = execute) {
    if (!/^f02-test-[a-f0-9-]{36}$/.test(project))
        throw new Error('Refusing non-disposable project');
    for (const args of [['ps', '-aq', '--filter', `label=com.docker.compose.project=${project}`], ['volume', 'ls', '-q', '--filter', `label=com.docker.compose.project=${project}`], ['network', 'ls', '-q', '--filter', `label=com.docker.compose.project=${project}`]]) {
        if (docker(args))
            throw new Error('Refusing to adopt existing project resources');
    }
}
async function readiness(compose, dir) {
    compose(['build', 'api', 'fixture-api', 'ledger-provision'], { timeout: 600000 });
    compose(['up', '-d', '--no-deps', 'api', 'fixture-api']);
    const urlOf = service => `http://${compose(['port', service, '3001'])}`;
    let api = urlOf('api'), fixture = urlOf('fixture-api');
    await waitHttp(api + '/health/live', 200);
    await waitHttp(api + '/health/ready', 503);
    await waitHttp(fixture + '/__test/protected', 503);
    compose(['up', '-d', 'ledger-provision', 'api', 'fixture-api']);
    await waitHttp(api + '/health/ready', 200);
    await waitHttp(fixture + '/health/ready', 200);
    assert.equal((await fetch(api + '/__test/protected')).status, 404);
    assert.equal((await (await fetch(fixture + '/__test/protected')).json()).invocations, 1);
    compose(['stop', 'ledger']);
    await waitHttp(api + '/health/ready', 503);
    await waitHttp(fixture + '/__test/protected', 503);
    compose(['start', 'ledger']);
    await waitHttp(api + '/health/ready', 200);
    await waitHttp(fixture + '/health/ready', 200);
    assert.equal((await (await fetch(fixture + '/__test/protected')).json()).invocations, 2);
    for (const [key, value] of [['LEDGER_PROBE_PASSWORD', '0'.repeat(64)], ['LEDGER_DATABASE', 'missing_database']]) {
        const override = join(dir, 'negative.yaml');
        await writeFile(override, `services:\n  fixture-api:\n    environment:\n      ${key}: "${value}"\n`, { mode: 0o600 });
        compose(['up', '-d', '--no-deps', '--force-recreate', 'fixture-api'], {}, override);
        fixture = urlOf('fixture-api');
        await waitHttp(fixture + '/health/live', 200);
        await waitHttp(fixture + '/health/ready', 503);
        await waitHttp(fixture + '/__test/protected', 503);
    }
    compose(['up', '-d', '--no-deps', '--force-recreate', 'fixture-api']);
    fixture = urlOf('fixture-api');
    await waitHttp(fixture + '/health/ready', 200);
    // Reprovision against the existing volume; never reset users/passwords/history.
    compose(['run', '--rm', 'ledger-provision']);
}
async function run(mode) {
    const project = createProjectName();
    await assertUnusedProject(project);
    const dir = await mkdtemp(join(tmpdir(), project + '-'));
    await initializeEnvironment(join(dir, '.env'));
    const base = ['compose', '--project-name', project, '--env-file', join(dir, '.env'), '-f', resolve('compose.yaml'), '-f', resolve('compose.verify.yaml')];
    const compose = (args, options, override) => execute([...base, ...(override ? ['-f', override] : []), ...args], options);
    const started = Date.now();
    try {
        if (mode === 'readiness')
            await readiness(compose, dir);
        else
            throw new Error('Requested lifecycle mode is not implemented yet; no success recorded');
        compose(['down', '--volumes', '--remove-orphans']);
        await rm(dir, { recursive: true, force: true });
        console.log(JSON.stringify({ scenario: mode, result: 'passed', durationMs: Date.now() - started }));
    }
    catch (error) {
        console.error(JSON.stringify({ scenario: mode, result: 'failed', project, privateEnvironmentDirectory: dir, error: error instanceof Error ? error.message : 'unknown failure' }));
        throw new Error('Verification failed; isolated resources retained for diagnosis. No developer volumes were removed.');
    }
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
    try {
        await run(parseMode(process.argv.slice(2)));
    }
    catch (error) {
        console.error(error instanceof Error ? error.message : 'Verification failed');
        process.exitCode = 1;
    }
}
