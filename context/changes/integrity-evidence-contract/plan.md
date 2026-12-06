# Integrity Evidence Contract Implementation Plan

## Overview

Plan roadmap F-01 as one reviewable contract-and-scenarios change, not a document-management implementation. Its outcome is an agreed basis for evaluating evidence and denying unsafe access. This invocation writes planning artifacts and a plan review only; all phases below describe future work and remain pending.

## Current State Analysis

- `context/foundation/roadmap.md:64–75` defines F-01 and its downstream consumers S-01, S-03, S-04 and S-06. It explicitly excludes completing storage or identity layers.
- `context/foundation/prd.md:79–101` requires independent receipt/log verification and fail-closed viewing; `:110–112` specifies permission, integrity and audit-recording guards.
- `package.json:5–9` contains build/dev/start/typecheck scripts, not a test command; `:11–27` contains frontend dependencies only. No ledger integration, proof verifier or document authorization implementation exists.
- `react-router.config.ts:6` still enables server rendering. F-01 does not change it. `.tool-versions:1` pins Node 24.14.0, whose built-in test runner suffices for a small document-consistency checker without dependencies.
- `context/foundation/README.md` establishes living foundation documents and change-local plans. The proposed contract, catalogue and scripts below do not exist yet; create their files and the `scripts/` parent during authorized execution.
- Base: `main` at `aa8b587d31bebf8d8573cd5ec252048ab8fb639e`. No remote is configured. Publication is a future external prerequisite, not a reason to block local planning.

## Desired End State

A maintainer can distinguish document inclusion, history consistency, reported-event integrity, bounded report completeness and actual-world access completeness. A reviewer can evaluate explicit positive and negative scenarios without trusting a UI badge. Downstream plans inherit a precise evidence/denial contract and cannot claim that a catalogue validator implements cryptographic security.

Deliverables: a foundation contract, a machine-readable acceptance-scenario catalogue, and a dependency-free structural/coverage checker with tests. No production verifier, secret, real document, external witness service or operational storage is created by this change.

## Confirmed Decision

On 2026-12-06 the user selected privileged-operator tampering coverage with independently held auditor evidence. The adversary may control the application and ledger host but not the auditor's trusted reference and verification environment. Detect conflicting changes/rollback relative to witnessed history; do not promise prevention of direct copying or detection of every access omitted by a compromised server. No first-use checkpoint fetched from that same untrusted server becomes trusted automatically.

## What We're NOT Doing

No authentication, API, database schema, ledger SDK integration, proof algorithm, evidence export implementation, UI badge, background witness service, deployment, runtime upgrade, SPA conversion or package rename. No legal/compliance certification or claim of absolute non-repudiation. No changes to agreed roles, permissions, retention, file formats or limits. No application implementation, push or PR during this planning-only run. No roadmap completion marking before delivery/acceptance.

## Implementation Approach

Keep one coherent outcome with two review units: (1) trust/evidence semantics and scenarios, then (2) structural consistency enforcement and its tests. The checker validates the catalogue as a specification; it does not simulate a ledger or infer truth from an expected-result field. Downstream integration tests must independently establish the observed behavior when implementations exist.

Use stable scenario identifiers `IEC-001` through `IEC-018`. The contract references these identifiers, and the checker enforces the required identifiers and bindings. Preserve identifiers in later revisions. No added package dependency or npm script is necessary.

## Critical Implementation Details

### Evidence claims and trust lifecycle

The contract must define distinct results: `verified`, `failed`, `unverifiable`. A valid inclusion proof alone is not evidence that a report is complete or latest. Verification is explicitly scoped to a database identity, document/version or event set, and an identified witnessed checkpoint/bounded interval. Historical verification is allowed against its stated trusted bound; do not reject legitimate historical views just because their version predates the latest known checkpoint. Detect a claimed current state regressing behind the verifier's retained state, not the age of the historical document.

Specify auditor-owned checkpoint establishment, append-only advancement after successful validation, preservation across restarts, provenance, isolation from the app operator, and explicit recovery/re-enrollment if references are lost or compromised. In F-01 these are acceptance obligations, not a selected custody product. Missing trust, unknown database identity, unsupported proof format, missing range boundaries or unavailable proof yields `unverifiable`, never silent trust-on-first-use, fallback verification or automatic state reset. Independent verification must not execute mutable verifier code supplied by the adversarial application as its sole trust basis.

Specify an evidence vocabulary, not a wire schema: document/version identity, exact-byte digest and algorithm identifier, ledger identity and transaction identity, bound metadata, inclusion/consistency evidence, and auditor-held reference provenance. Event evidence binds actor identity, action, version, application-recorded timestamp and transaction identity. A committed timestamp/actor assertion is tamper-evident data, not independent proof of wall-clock accuracy or the physical person's actions. Server signatures alone do not repair a compromised trust reference.

Define per-record integrity separately from report completeness. A report needs a declared authorized scope and bounded interval with sufficient coverage evidence; valid proofs for selected events do not prove that none were omitted. Redaction/pagination must preserve provable authorized-scope coverage without exposing others' records. If completeness cannot be demonstrated, do not claim a complete verified history. Never claim knowledge of unrecorded real-world events. Freeze, split-view and post-checkpoint omissions may remain undetectable without new independent observations; report the verified bound, not an unqualified latest/complete claim.

The minimum completeness claim is **all committed records matching a verifier-checkable authorized-scope predicate within an explicitly identified ledger-ordered interval, exactly once**. Name the ledger identity, document/version/event selection, interval edges and their inclusive/exclusive interpretation, and trusted checkpoint anchoring the upper bound. Coverage evidence must bind that scope, both boundaries and the trusted state, account for every matching record, and establish empty results and continuity across pages without silently dropping records during filtering/redaction. A server-asserted count, page list or set of inclusion proofs is insufficient by itself. Timestamp filters describe recorded timestamps, not independently proven wall-clock intervals; post-boundary and never-recorded activity remain outside the claim. If the scope/boundaries or coverage cannot be independently checked, completeness is `unverifiable`. F-01 specifies these evidence obligations; selecting a concrete proof format, privacy-preserving coverage mechanism or verification algorithm remains downstream work, not an asserted immudb query capability.

### Access ordering and event meaning

For an honest enforcement path, deny any content bytes unless current permission for the version/action, integrity verification and durable audit recording all succeed. Unknown authorization or recording outcomes deny access. Bind verification and the committed event to the exact version/action delivered; a retry or stale grant must not retarget another version. Define the authorization decision point and recheck when the version/action or relevant grant changes before delivery. A historical download needs both history and download grants; an Auditor/Administrator label does not override document scope.

The mandatory event means an authorized release/open/download attempt committed before bytes are released. Transport failure afterward does not erase it and is not proof of successful receipt or human reading. Denied requests must not be presented as successful access events; additional denial logging is not a new product requirement. A malicious operator can bypass application enforcement: the contract must not extend honest-path denial guarantees to a fully compromised host.

## Development Workflow

Reuse `codex/integrity-evidence-contract`. After each coherent future step, run its checks and commit explicit touched paths. After development, run the implementation review and fix loop, then publish only when a remote and permission are established. Include a short PR guide: purpose, review order, evidence, limitations and manual walkthrough. No automatic merge. The current planning run stops after plan review, with every execution criterion pending.

## Phase 1: Evidence contract and scenario catalogue

### Changes Required

**Files (new):** `context/foundation/integrity-evidence-contract.md`, `context/foundation/integrity-evidence-scenarios.json`.

**Intent:** Make independent verification claims, limitations and denial behavior testable before downstream product implementation.

**Contract:** The Markdown document has sections `Scope and claims`, `Trust boundaries`, `Evidence requirements`, `Verification outcomes`, `Access decision`, `Acceptance scenarios`, `Downstream obligations`, and `Sources`. Cover all semantics above; reference the scenario catalogue rather than maintaining a second outcome table. Tie FR-005/010/012/013 and NFR-03/04/05 to explicit scenario IDs. Explain the effect on S-01/S-03/S-04/S-06, with version/download obligations inherited by later slices. Preserve product decisions and include source links with access date and a clear separation between source facts and proposed product policy.

Catalogue top level: `schemaVersion: 1`, `scenarios` array. Each entry has unique `id`, `category`, `title`, `prdRefs` array, nonempty `given`, `when`, `then` strings, `expected` object and `proves`/`doesNotProve` strings. `expected` contains `integrity` (`verified|failed|unverifiable|not-evaluated`), `historyCompleteness` (`verified|unverifiable|not-evaluated`), `contentRelease` (`allow|deny|not-applicable`) and `accessEvent` (`required-before-release|not-required|not-applicable`). These are expected results, never observed security test results.

Required cases and bindings:

| ID | Category | Scenario obligation |
|---|---|---|
| IEC-001 | valid | Valid authorized version/evidence and durable event permits release |
| IEC-002 | content-tamper | Changed document bytes fail verification and deny release |
| IEC-003 | metadata-tamper | Substituted version/digest or bound metadata fails |
| IEC-004 | event-tamper | Altered committed actor/action/version/time fails |
| IEC-005 | rollback | Claimed current ledger behind a retained trusted state is rejected |
| IEC-006 | split-view | Conflicting history against an independently held reference fails; unseen forks are not claimed detectable |
| IEC-007 | missing-trust | Missing/lost/compromised reference or server-only first-use state is unverifiable |
| IEC-008 | unavailable-proof | Missing, unavailable or unsupported proof is unverifiable and denies release |
| IEC-009 | unauthorized | Wrong account/document/version/action permission denies access regardless of proof validity |
| IEC-010 | recording-failure | Failed or indeterminate durable access-event recording denies release |
| IEC-011 | delivery-failure | Event committed but transfer fails; no claim of receipt or reading, no event erasure |
| IEC-012 | omission | Valid individual events with omitted matching records, an unproved empty result or a page-boundary gap cannot establish history completeness; server counts alone do not repair coverage |
| IEC-013 | authorized-revision | Legitimate new version preserves old evidence; it is not classified as tampering |
| IEC-014 | historical-version | Authorized past version verifies at its stated bound without being mistaken for ledger rollback |
| IEC-015 | scope-substitution | Cross-ledger or different-document receipt/event substitution is rejected |
| IEC-016 | stale-or-retried-access | Recheck changed grants/targets; retries cannot bypass gates or fabricate confirmed deliveries |
| IEC-017 | bounded-completeness | Coverage binds an authorized-scope predicate and explicit ledger interval to a trusted checkpoint, accounting for all matching records exactly once, including empty/page-boundary cases; supports only that interval, not all real-world access |
| IEC-018 | frozen-evidence | Previously valid evidence with no newer witness supports only its historical bound, not freshness |

Every scenario specifies concrete preconditions, evidence mutation/absence and observable expected result; avoid generic placeholders. Use synthetic identities, no secrets or business documents. Integrity success never overrides denied permission or failed recording. `historyCompleteness: verified` is permitted only with a documented bounded coverage obligation, not just individual inclusion proofs.

### Success Criteria

#### Automated Verification:

- Validate the scenario catalogue as JSON: `node -e "JSON.parse(require('node:fs').readFileSync('context/foundation/integrity-evidence-scenarios.json','utf8'))"`.
- Check changed documentation for whitespace errors: `git diff --check`.

## Phase 2: Contract consistency checker and its regression tests

### Changes Required

**Files (new):** `scripts/verify-integrity-contract.mjs`, `scripts/verify-integrity-contract.test.mjs` (create `scripts/`).

**Intent:** Prevent loss of scenario coverage or contradiction between the living contract and catalogue without installing a test framework.

**Contract:** Export a pure `validateContract(markdown, catalogue)` returning diagnostic strings. A direct CLI invocation loads the two foundation artifacts relative to the script, prints actionable diagnostics and exits nonzero on invalid input; importing the module must not execute its CLI. Validate required headings, unique/exact required IDs and their category binding, known PRD references, populated fields/enums, document-to-catalogue references and deny/allow consistency. Require every scoped FR/NFR to appear. Reject `contentRelease: allow` unless integrity is verified and the event is required before release. Require `contentRelease: deny` for IEC-009 (unauthorized) and IEC-010 (failed/indeterminate recording) even when integrity is verified and `accessEvent` is `required-before-release`; an event requirement does not assert successful recording. Evidence-only cases use `not-applicable` rather than implying content delivery. Do not equate catalogue statements with cryptographic or runtime observations.

**Tests:** Node built-in `node:test` and assertions; a valid synthetic minimal contract/catalogue passes. Mutations independently remove each required case, duplicate IDs, swap category bindings, break references, remove headings, corrupt enums/fields, omit scoped requirement coverage and pair allowed release with failed/unavailable integrity or missing mandatory recording. Independently mutate IEC-009 and IEC-010 to `contentRelease: allow` while retaining verified integrity and a required-before-release event; each must produce a specific diagnostic. CLI tests use temporary directories/fixtures or explicit exported validation without altering committed artifacts. Assert a malformed JSON/read failure produces a nonzero CLI result. Tests must inspect diagnostics, not only a Boolean. Include an import-side-effect regression test and prove the real catalogue passes. No live service or credential required.

### Success Criteria

#### Automated Verification:

- Run contract consistency checks: `node scripts/verify-integrity-contract.mjs`.
- Run validator regression tests: `node --test scripts/verify-integrity-contract.test.mjs`.
- Confirm the final diff contains only the contract, catalogue, validator/tests and attributable workflow metadata: `git diff --stat aa8b587...HEAD`.

## Phase 3: Implementation Review and Publication

### Scope and dependency

This phase applies only after future authorized development. Review the entire change against F-01, validate every fix and keep planning documents synchronized. No remote currently exists: publication is pending until the user supplies an authorized destination; never invent one, call publication passed, or block the earlier local contract work. Jira steps are inapplicable because no issue was supplied.

### Success Criteria

#### Automated Verification:

- Run `/10x-impl-review integrity-evidence-contract --auto-fix`; resolve in-scope findings, validate fixes and save the review report.
- Rerun the contract checker and its regression tests on the final reviewed inputs; record command results and input fingerprints.
- After an authorized remote destination exists, push the dedicated branch and create or update its PR with an evidence-backed reviewer guide; record and verify the PR URL. Do not merge.

## Phase 4: Manual Verification

### Human walkthrough

After implementation review and available publication, the user reviews the contract and scenario outcomes, not a fictitious running document system. Keep these criteria pending until explicit confirmations. If publication remains unavailable, report it separately; do not claim the full lifecycle is complete.

### Success Criteria

#### Manual Verification:

- Confirm the written trust boundary includes privileged-operator tampering, independent auditor custody and the explicitly stated detection limits.
- Walk through valid, altered, rolled-back, unanchored, omitted-event and unavailable-evidence examples; confirm the stated results never overclaim verification or authorize content on failed gates.
- Confirm each unlocked roadmap slice has specific acceptance obligations and that scenario/checker success is not presented as proof of implemented security.

## Testing Strategy

This is specification verification. JSON parsing and the checker prove structure/coverage; mutation tests prove the checker detects those defects. Human review assesses truth and adequacy of the contract. None proves ledger cryptography, enforcement or absence of tampering. Those require downstream real integration/adversarial tests. Application builds/typechecks are not required for isolated documentation and dependency-free tooling; widen checks if implementation unexpectedly touches application code, or reject the scope drift.

## Risks and Migration

No production data or runtime interfaces change. New foundation artifacts are normative acceptance inputs, not evidence that their requirements have been implemented. Retain the immutable historical bootstrap log. Do not mark F-01 done during planning. A later algorithm/SDK choice must be version-checked and adversarially tested; no custom cryptographic algorithm is prescribed here. A missing remote blocks publication only. Reverting the isolated contract/tooling commits restores the prior documentation baseline without data migration.

## References

- Roadmap F-01: `context/foundation/roadmap.md:64–75`; PRD: `context/foundation/prd.md:79–112`.
- User-approved threat boundary: this change's `change.md` Notes (2026-12-06).
- [Official verified reads](https://immudb.io/docs/develop/reading/) (accessed 2026-12-06): verified operations include proof validation; ordinary retrieval is not equivalent.
- [immudb technical paper](https://codenotary.s3.amazonaws.com/Research-Paper-immudb-CodeNotary_v3.0.pdf) (accessed 2026-12-06): clients/auditors maintain validated states and compare inclusion/consistency evidence. Its discussion is architectural, not proof this application is secure.
- [Historical verifier advisory](https://github.com/codenotary/immudb/security/advisories/GHSA-672p-m5jq-mrh8) (accessed 2026-12-06): demonstrates that verifier correctness needs testing; it is not evidence of a vulnerability in an SDK installed here (none exists).

## Progress

### Phase 1: Evidence contract and scenario catalogue

#### Automated

- [x] 1.1 Validate the scenario catalogue as JSON: `node -e "JSON.parse(require('node:fs').readFileSync('context/foundation/integrity-evidence-scenarios.json','utf8'))"`. — 484358f
- [x] 1.2 Check changed documentation for whitespace errors: `git diff --check`. — 484358f

### Phase 2: Contract consistency checker and its regression tests

#### Automated

- [x] 2.1 Run contract consistency checks: `node scripts/verify-integrity-contract.mjs`. — 21cb14d
- [x] 2.2 Run validator regression tests: `node --test scripts/verify-integrity-contract.test.mjs`. — 21cb14d
- [x] 2.3 Confirm the final diff contains only the contract, catalogue, validator/tests and attributable workflow metadata: `git diff --stat aa8b587...HEAD`. — 21cb14d

### Phase 3: Implementation Review and Publication

#### Automated

- [x] 3.1 Run `/10x-impl-review integrity-evidence-contract --auto-fix`; resolve in-scope findings, validate fixes and save the review report. — ce7eae4
- [x] 3.2 Rerun the contract checker and its regression tests on the final reviewed inputs; record command results and input fingerprints. — ce7eae4
- [ ] 3.3 After an authorized remote destination exists, push the dedicated branch and create or update its PR with an evidence-backed reviewer guide; record and verify the PR URL. Do not merge.

### Phase 4: Manual Verification

#### Manual

- [ ] 4.1 Confirm the written trust boundary includes privileged-operator tampering, independent auditor custody and the explicitly stated detection limits.
- [ ] 4.2 Walk through valid, altered, rolled-back, unanchored, omitted-event and unavailable-evidence examples; confirm the stated results never overclaim verification or authorize content on failed gates.
- [ ] 4.3 Confirm each unlocked roadmap slice has specific acceptance obligations and that scenario/checker success is not presented as proof of implemented security.
