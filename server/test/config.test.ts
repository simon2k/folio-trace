import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadConfig } from '../src/config';
const env = { LEDGER_URL: 'http://ledger:8080', LEDGER_DATABASE: 'foliotrace', LEDGER_PROBE_USERNAME: 'probe', LEDGER_PROBE_PASSWORD: 'a'.repeat(64), PORT: '3001' };
test('loads explicit local settings without privileged credentials', () => {
    const result = loadConfig(env);
    assert.equal(result.port, 3001);
    assert.equal(result.database, 'foliotrace');
    assert.equal('adminPassword' in result, false);
});
test('rejects missing or placeholder credentials and invalid targets', () => {
    for (const patch of [{ LEDGER_PROBE_PASSWORD: '' }, { LEDGER_PROBE_PASSWORD: 'replace-me' }, { LEDGER_URL: 'file:///tmp/x' }, { LEDGER_URL: 'http://secret@ledger:8080' }, { LEDGER_DATABASE: '../defaultdb' }, { PORT: 'NaN' }]) {
        assert.throws(() => loadConfig({ ...env, ...patch }), /Invalid environment configuration/);
    }
});
