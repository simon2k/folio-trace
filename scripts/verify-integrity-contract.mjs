import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const categories = ['valid', 'content-tamper', 'metadata-tamper', 'event-tamper', 'rollback', 'split-view', 'missing-trust', 'unavailable-proof', 'unauthorized', 'recording-failure', 'delivery-failure', 'omission', 'authorized-revision', 'historical-version', 'scope-substitution', 'stale-or-retried-access', 'bounded-completeness', 'frozen-evidence'];
const headings = ['Scope and claims', 'Trust boundaries', 'Evidence requirements', 'Verification outcomes', 'Access decision', 'Acceptance scenarios', 'Downstream obligations', 'Sources'];
const scopedRefs = ['FR-005', 'FR-010', 'FR-012', 'FR-013', 'NFR-03', 'NFR-04', 'NFR-05'];
const knownRefs = new Set([...Array.from({ length: 14 }, (_, i) => `FR-${String(i + 1).padStart(3, '0')}`), ...Array.from({ length: 10 }, (_, i) => `NFR-${String(i + 1).padStart(2, '0')}`), 'US-01']);
const enums = {
  integrity: ['verified', 'failed', 'unverifiable', 'not-evaluated'],
  historyCompleteness: ['verified', 'unverifiable', 'not-evaluated'],
  contentRelease: ['allow', 'deny', 'not-applicable'],
  accessEvent: ['required-before-release', 'not-required', 'not-applicable'],
};
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const text = value => typeof value === 'string' && value.trim().length > 0;

// Specification checks only: no cryptography, authorization or ledger operations.
export function validateContract(markdown, catalogue) {
  const errors = [];
  if (typeof markdown !== 'string') return ['Contract must be Markdown text'];
  const presentHeadings = [...markdown.matchAll(/^## (.+)$/gm)].map(match => match[1]);
  for (const heading of headings) if (!presentHeadings.includes(heading)) errors.push(`Missing heading: ${heading}`);
  if (!object(catalogue) || catalogue.schemaVersion !== 1 || !Array.isArray(catalogue.scenarios)) return [...errors, 'Catalogue requires schemaVersion 1 and scenarios array'];
  const seen = new Set();
  const covered = new Set();
  const requiredIds = categories.map((_, i) => `IEC-${String(i + 1).padStart(3, '0')}`);
  for (const [index, scenario] of catalogue.scenarios.entries()) {
    if (!object(scenario)) { errors.push(`Scenario ${index}: must be an object`); continue; }
    const id = scenario.id;
    if (!requiredIds.includes(id)) errors.push(`Unknown scenario ID: ${id}`);
    if (seen.has(id)) errors.push(`Duplicate scenario ID: ${id}`);
    seen.add(id);
    if (requiredIds.includes(id) && scenario.category !== categories[requiredIds.indexOf(id)]) errors.push(`${id}: category binding mismatch`);
    for (const key of ['title', 'given', 'when', 'then', 'proves', 'doesNotProve']) if (!text(scenario[key])) errors.push(`${id}: ${key} must be nonempty text`);
    if (!Array.isArray(scenario.prdRefs) || !scenario.prdRefs.length) errors.push(`${id}: prdRefs must be nonempty`);
    else for (const ref of scenario.prdRefs) {
      if (!knownRefs.has(ref)) errors.push(`${id}: unknown PRD reference ${ref}`);
      else covered.add(ref);
    }
    const expected = scenario.expected;
    if (!object(expected)) { errors.push(`${id}: expected must be an object`); continue; }
    for (const [key, values] of Object.entries(enums)) if (!values.includes(expected[key])) errors.push(`${id}: invalid expected.${key}`);
    if (expected.contentRelease === 'allow' && (expected.integrity !== 'verified' || expected.accessEvent !== 'required-before-release')) errors.push(`${id}: allowed release requires verified integrity and mandatory pre-release event`);
    if (['IEC-009', 'IEC-010', 'IEC-016'].includes(id) && expected.contentRelease !== 'deny') errors.push(`${id}: permission/recording failure must deny release`);
    if (['IEC-004', 'IEC-005', 'IEC-006', 'IEC-012', 'IEC-013', 'IEC-015', 'IEC-017', 'IEC-018'].includes(id) && (expected.contentRelease !== 'not-applicable' || expected.accessEvent !== 'not-applicable')) errors.push(`${id}: evidence-only case must not imply content delivery`);
    if (expected.historyCompleteness === 'verified' && id !== 'IEC-017') errors.push(`${id}: only bounded coverage case may claim complete history`);
  }
  for (const id of requiredIds) {
    if (!seen.has(id)) errors.push(`Missing scenario: ${id}`);
    if (!new RegExp(`\\b${id}\\b`).test(markdown)) errors.push(`Contract missing scenario reference: ${id}`);
  }
  for (const id of markdown.match(/\bIEC-\d{3}\b/g) ?? []) if (!seen.has(id)) errors.push(`Contract references absent scenario: ${id}`);
  for (const ref of scopedRefs) if (!covered.has(ref)) errors.push(`Missing scoped PRD coverage: ${ref}`);
  return errors;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const markdown = readFileSync(new URL('../context/foundation/integrity-evidence-contract.md', import.meta.url), 'utf8');
    const catalogue = JSON.parse(readFileSync(new URL('../context/foundation/integrity-evidence-scenarios.json', import.meta.url), 'utf8'));
    const errors = validateContract(markdown, catalogue);
    if (errors.length) { console.error(errors.join('\n')); process.exitCode = 1; }
    else console.log('Integrity contract specification checks passed (not runtime security verification).');
  } catch (error) { console.error(`Cannot check integrity contract: ${error.message}`); process.exitCode = 1; }
}
