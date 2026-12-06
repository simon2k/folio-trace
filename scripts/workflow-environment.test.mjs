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
  } finally { await rm(dir, { recursive: true, force: true }); }
});
