import { randomUUID, randomBytes, createHash } from 'node:crypto';
import { spawnSync, execFileSync } from 'node:child_process';
import { mkdtemp, writeFile, appendFile, rm, mkdir, readFile } from 'node:fs/promises';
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
export async function readHttp(url, timeoutMs = 3000) {
    const response = await fetch(url, { signal: AbortSignal.timeout(timeoutMs) });
    return { status: response.status, body: await response.text() };
}
async function waitHttp(url, status) {
    const deadline = Date.now() + 30000;
    while (Date.now() < deadline) {
        try {
            const response = await readHttp(url);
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
    assert.equal((await readHttp(api + '/__test/protected')).status, 404);
    assert.equal(JSON.parse((await readHttp(fixture + '/__test/protected')).body).invocations, 1);
    compose(['stop', 'ledger']);
    await waitHttp(api + '/health/ready', 503);
    await waitHttp(fixture + '/__test/protected', 503);
    compose(['start', 'ledger']);
    await waitHttp(api + '/health/ready', 200);
    await waitHttp(fixture + '/health/ready', 200);
    assert.equal(JSON.parse((await readHttp(fixture + '/__test/protected')).body).invocations, 2);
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
    // Normal startup must not bypass a failed required provisioner.
    compose(['rm', '-s', '-f', 'api']);
    const failedProvision = join(dir, 'failed-provision.yaml');
    await writeFile(failedProvision, `services:\n  ledger-provision:\n    environment:\n      IMMUDB_ADMIN_PASSWORD: "${'0'.repeat(64)}"\n`, { mode: 0o600 });
    assert.throws(() => compose(['up', '-d', 'api'], {}, failedProvision), /failed/);
    assert.equal(compose(['ps', '--status', 'running', '--services']).split('\n').includes('api'), false);
    compose(['up', '-d', 'api']);
    await waitHttp(urlOf('api') + '/health/ready', 200);
}
async function survival(compose, dir, upgrade) {
    const results = [];
    const tools = args => {
        const output = compose(['--profile', 'tools', 'run', '--rm', ...args]);
        for (const line of output.split('\n')) {
            if (!line.startsWith('{'))
                continue;
            const item = JSON.parse(line);
            if (['seed', 'verify'].includes(item.scenario))
                results.push({ scenario: item.scenario, checkpointTx: String(item.checkpointTx), entries: item.entries });
            if (item.scenario === 'check-tampered') {
                assert.equal(item.result, 'rejected_by_sdk');
                results.push({ scenario: item.scenario, result: item.result });
            }
        }
        return output;
    };
    compose(['--profile', 'tools', 'build', 'ledger-tools', 'ledger-provision'], { timeout: 600000 });
    let old;
    if (upgrade) {
        old = join(dir, 'old-ledger.yaml');
        await writeFile(old, 'services:\n  ledger:\n    image: codenotary/immudb:1.12.1@sha256:fadc7ceaf65bbc2eb9455a369f33ae371192bf1a4c84304ccfdbada97c5c1a80\n');
    }
    compose(['up', '-d', 'ledger-provision'], {}, old);
    // up waits for ledger health; wait for provision completion before seeding.
    compose(['wait', 'ledger-provision'], {}, old);
    tools(['state-init']);
    tools(['ledger-tools', 'test']);
    tools(['ledger-tools', 'seed']);
    tools(['ledger-tools', 'check-tampered']);
    if (!upgrade) {
        compose(['restart', 'ledger']);
        compose(['up', '-d', '--wait', '--wait-timeout', '60', 'ledger']);
        tools(['ledger-tools', 'verify']);
        compose(['kill', '-s', 'SIGKILL', 'ledger']);
        compose(['up', '-d', '--force-recreate', '--wait', '--wait-timeout', '60', 'ledger']);
        tools(['ledger-tools', 'verify']);
    }
    compose(['stop', 'ledger']);
    tools(['backup-copy']);
    if (upgrade) {
        compose(['up', '-d', '--force-recreate', '--wait', '--wait-timeout', '60', 'ledger']);
    }
    else {
        tools(['restore-copy']);
        const restored = join(dir, 'restored-ledger.yaml');
        await writeFile(restored, 'services:\n  ledger:\n    volumes: !override [ledger-restore:/var/lib/immudb]\n');
        compose(['up', '-d', '--force-recreate', '--wait', '--wait-timeout', '60', 'ledger'], {}, restored);
    }
    tools(['ledger-tools', 'verify']);
    tools(['ledger-tools', 'check-tampered']);
    return results;
}
export async function inputFingerprint() {
    const files = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '-z'], { encoding: 'utf8' }).split('\0').filter(Boolean).filter(path => !path.startsWith('context/') && !['README.md', 'AGENTS.md'].includes(path)).sort();
    const hash = createHash('sha256');
    for (const file of files) {
        hash.update(file + '\0');
        hash.update(await readFile(file));
        hash.update('\0');
    }
    return hash.digest('hex');
}
async function writeEvidence(mode, report, directory) {
    await mkdir(directory, { recursive: true });
    await writeFile(join(directory, `${mode}.json`), JSON.stringify(report, null, 2) + '\n');
}
export async function withEvidence(mode, action, directory = '.workflow-evidence') {
    const attempt = { scenario: mode, runId: randomUUID(), startedAt: new Date().toISOString() };
    await writeEvidence(mode, { ...attempt, result: 'running' }, directory);
    try {
        const detail = await action();
        const evidence = { ...detail, ...attempt, finishedAt: new Date().toISOString(), result: 'passed' };
        await writeEvidence(mode, evidence, directory);
        return evidence;
    }
    catch (error) {
        await writeEvidence(mode, { ...attempt, finishedAt: new Date().toISOString(), result: 'failed' }, directory);
        throw error;
    }
}
async function run(mode) {
    const evidence = await withEvidence(mode, async () => {
        if (mode === 'all') {
            // Invalidate prior child reports even if packaging or an earlier mode fails.
            for (const scenario of ['readiness', 'durability', 'upgrade'])
                await writeEvidence(scenario, { scenario, result: 'pending', startedAt: new Date().toISOString() }, '.workflow-evidence');
            const { verifyPackaging } = await import('./verify-workflow-packaging.mjs');
            await verifyPackaging(execute);
            for (const scenario of ['readiness', 'durability', 'upgrade'])
                await run(scenario);
            return {};
        }
        return runScenario(mode);
    });
    console.log(JSON.stringify(evidence));
}
async function runScenario(mode) {
    const project = createProjectName();
    await assertUnusedProject(project);
    const dir = await mkdtemp(join(tmpdir(), project + '-'));
    await initializeEnvironment(join(dir, '.env'));
    await appendFile(join(dir, '.env'), `LEDGER_WRITER_PASSWORD=${randomBytes(32).toString('hex')}\n`);
    const base = ['compose', '--project-name', project, '--env-file', join(dir, '.env'), '-f', resolve('compose.yaml'), '-f', resolve('compose.verify.yaml')];
    const compose = (args, options, override) => execute([...base, ...(override ? ['-f', override] : []), ...args], options);
    const started = Date.now();
    const fingerprint = await inputFingerprint();
    const imagePins = (await Promise.all(['Dockerfile', 'server/Dockerfile', 'tools/ledger-fixture/Dockerfile', 'compose.yaml', 'scripts/verify-workflow-environment.mjs'].map(file => readFile(file, 'utf8')))).flatMap(text => text.match(/[a-z0-9/.-]+:[a-z0-9.-]+@sha256:[a-f0-9]{64}/g) ?? []);
    try {
        const results = mode === 'readiness' ? await readiness(compose, dir) : await survival(compose, dir, mode === 'upgrade');
        assert.equal(await inputFingerprint(), fingerprint, 'verification inputs changed during scenario');
        const evidence = { inputFingerprint: fingerprint, node: process.version, platform: `${process.platform}/${process.arch}`, docker: execute(['version', '--format', '{{.Server.Version}}']), compose: execute(['compose', 'version', '--short']), imagePins: [...new Set(imagePins)].sort(), sdk: 'github.com/codenotary/immudb@v1.12.2', scenario: mode, result: 'passed', durationMs: Date.now() - started, targetVersion: '1.12.2', ...(mode === 'upgrade' ? { fromVersion: '1.12.1' } : {}), checkpoints: results ?? [] };
        compose(['--profile', 'tools', 'down', '--volumes', '--remove-orphans']);
        await rm(dir, { recursive: true, force: true });
        return evidence;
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
