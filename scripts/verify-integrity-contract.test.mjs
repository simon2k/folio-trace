import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, mkdirSync, copyFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { validateContract } from './verify-integrity-contract.mjs';
const script = new URL('./verify-integrity-contract.mjs', import.meta.url);
const markdown = readFileSync(new URL('../context/foundation/integrity-evidence-contract.md', import.meta.url), 'utf8');
const catalogue = JSON.parse(readFileSync(new URL('../context/foundation/integrity-evidence-scenarios.json', import.meta.url), 'utf8'));
// Child CLIs are ordinary processes, not nested Node test-runner workers.
const childEnv = { ...process.env };
delete childEnv.NODE_TEST_CONTEXT;
const clone = () => structuredClone(catalogue);
function rejects(name, mutate, diagnostic) {
  test(name, () => { const data = clone(); mutate(data); assert.ok(validateContract(markdown, data).some(message => message.includes(diagnostic)), diagnostic); });
}
test('real contract/catalogue passes', () => assert.deepEqual(validateContract(markdown, catalogue), []));
test('synthetic minimal catalogue passes', () => {
  const data = clone();
  for (const s of data.scenarios) for (const key of ['title', 'given', 'when', 'then', 'proves', 'doesNotProve']) s[key] = 'Synthetic assertion';
  const headings = [...markdown.matchAll(/^## .+$/gm)].map(m => m[0]);
  assert.deepEqual(validateContract([...headings, ...data.scenarios.map(s => s.id)].join('\n'), data), []);
});
for (const s of catalogue.scenarios) rejects(`missing ${s.id}`, d => { d.scenarios = d.scenarios.filter(x => x.id !== s.id); }, `Missing scenario: ${s.id}`);
rejects('duplicate ID', d => d.scenarios.push(d.scenarios[0]), 'Duplicate scenario ID');
rejects('unknown ID', d => d.scenarios[0].id = 'IEC-999', 'Unknown scenario ID');
rejects('category swapped', d => d.scenarios[0].category = 'rollback', 'category binding mismatch');
rejects('unknown PRD ref', d => d.scenarios[0].prdRefs.push('FR-999'), 'unknown PRD reference');
rejects('missing schema', d => delete d.schemaVersion, 'schemaVersion');
for (const key of ['title', 'given', 'when', 'then', 'proves', 'doesNotProve']) rejects(`empty ${key}`, d => d.scenarios[0][key] = ' ', `${key} must be nonempty`);
for (const key of ['integrity', 'historyCompleteness', 'contentRelease', 'accessEvent']) rejects(`invalid ${key}`, d => d.scenarios[0].expected[key] = 'invalid', `invalid expected.${key}`);
for (const ref of catalogue.scenarios[0].prdRefs) rejects(`missing coverage ${ref}`, d => d.scenarios.forEach(s => s.prdRefs = s.prdRefs.filter(r => r !== ref)), `Missing scoped PRD coverage: ${ref}`);
for (const integrity of ['failed', 'unverifiable']) rejects(`release with ${integrity}`, d => d.scenarios[0].expected.integrity = integrity, 'allowed release requires');
rejects('release without required recording', d => d.scenarios[0].expected.accessEvent = 'not-required', 'allowed release requires');
for (const id of ['IEC-009', 'IEC-010']) rejects(`deny invariant ${id}`, d => Object.assign(d.scenarios.find(s => s.id === id).expected, { integrity: 'verified', accessEvent: 'required-before-release', contentRelease: 'allow' }), `${id}: permission/recording failure must deny`);
for (const mutation of [{ integrity: 'unverifiable' }, { accessEvent: 'not-required' }]) rejects(`historical release retains gate ${JSON.stringify(mutation)}`, d => Object.assign(d.scenarios.find(s => s.id === 'IEC-014').expected, mutation), 'IEC-014: allowed release requires');
rejects('evidence case delivery', d => d.scenarios[3].expected.contentRelease = 'allow', 'evidence-only');
rejects('unbounded completeness', d => d.scenarios[0].expected.historyCompleteness = 'verified', 'only bounded coverage');
for (const heading of [...markdown.matchAll(/^## (.+)$/gm)].map(m => m[0])) test(`missing ${heading}`, () => assert.ok(validateContract(markdown.replace(heading, ''), catalogue).some(m => m.includes('Missing heading'))));
test('missing document reference', () => assert.ok(validateContract(markdown.replaceAll('IEC-001', ''), catalogue).some(m => m.includes('missing scenario reference'))));
test('unknown document reference', () => assert.ok(validateContract(markdown + '\nIEC-999', catalogue).some(m => m.includes('absent scenario'))));
for (const malformed of [null, [], {}, { schemaVersion: 1, scenarios: [null] }]) test(`malformed input ${JSON.stringify(malformed)}`, () => assert.ok(validateContract(markdown, malformed).length));
test('import has no side effects', () => {
  const result = spawnSync(process.execPath, ['--input-type=module', '-e', `await import(${JSON.stringify(script.href)})`], { env: childEnv, encoding: 'utf8', cwd: tmpdir() });
  assert.equal(result.status, 0); assert.equal(result.stdout, ''); assert.equal(result.stderr, '');
});
test('CLI uses script-relative paths, not current directory', () => {
  const result = spawnSync(process.execPath, [script.pathname], { env: childEnv, encoding: 'utf8', cwd: tmpdir() });
  assert.equal(result.status, 0); assert.match(result.stdout, /specification checks passed/);
});
for (const mode of ['missing', 'malformed', 'invalid']) test(`CLI diagnoses ${mode} catalogue`, () => {
  const root = mkdtempSync(join(tmpdir(), 'iec-'));
  try {
    mkdirSync(join(root, 'scripts')); mkdirSync(join(root, 'context/foundation'), { recursive: true });
    copyFileSync(script, join(root, 'scripts/check.mjs'));
    writeFileSync(join(root, 'context/foundation/integrity-evidence-contract.md'), markdown);
    if (mode !== 'missing') writeFileSync(join(root, 'context/foundation/integrity-evidence-scenarios.json'), mode === 'malformed' ? '{broken' : '{}');
    const result = spawnSync(process.execPath, [join(root, 'scripts/check.mjs')], { env: childEnv, encoding: 'utf8' });
    assert.equal(result.status, 1); assert.match(result.stderr, mode === 'invalid' ? /schemaVersion/ : /Cannot check integrity contract/);
  } finally { rmSync(root, { recursive: true, force: true }); }
});
