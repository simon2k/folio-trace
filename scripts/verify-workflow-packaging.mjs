import { mkdtemp, mkdir, writeFile, copyFile, access, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
// Deliberately dirty synthetic contexts; never copy actual local credentials.
export async function verifyPackaging(execute) {
    const dir = await mkdtemp(join(tmpdir(), 'f02-packaging-'));
    try {
        for (const [name, ignore, excluded] of [
            ['server', 'server/.dockerignore', ['.env', '.env.local', 'node_modules/host-only', 'dist/stale.js', '.workflow-evidence/private.json']],
            ['frontend', '.dockerignore', ['.env', '.env.local', 'node_modules/host-only', 'build/stale.js', '.git/config', 'server/.env', 'tools/local-data']],
        ]) {
            const context = join(dir, name), output = join(dir, `${name}-output`);
            await mkdir(context);
            await copyFile(ignore, join(context, '.dockerignore'));
            await writeFile(join(context, 'Dockerfile'), 'FROM scratch\nCOPY . /\n');
            await writeFile(join(context, 'source.txt'), 'required source');
            for (const file of excluded) {
                await mkdir(join(context, file, '..'), { recursive: true });
                await writeFile(join(context, file), 'harmless sentinel, never a secret');
            }
            execute(['build', '--output', `type=local,dest=${output}`, context], { timeout: 120000 });
            await access(join(output, 'source.txt'));
            for (const file of excluded)
                await assert.rejects(access(join(output, file)), { code: 'ENOENT' });
        }
        console.log('Dirty-context packaging exclusions passed (synthetic sentinels only).');
    }
    finally {
        await rm(dir, { recursive: true, force: true });
    }
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
    const { execute } = await import('./verify-workflow-environment.mjs');
    await verifyPackaging(execute);
}
