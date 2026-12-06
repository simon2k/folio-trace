# Durable, ready workflow environment — plan brief

> Full plan: `context/changes/durable-ready-workflow-environment/plan.md`

## What & Why

F-02 makes the first protected workflow safely runnable: a reproducible local environment with ledger-readiness, committed-history survival and failure-diagnostic hooks. Before storing real business documents, developers need observable evidence that service startup, failure, restart and upgrades do not silently admit requests or lose acknowledged history.

## Starting Point

The repository has a working React Router/React TypeScript starter and the F-01 evidence contract/checker, but no Nest API, ledger connection or Compose environment. The frontend is currently SSR despite the intended eventual SPA. F-01's implementation is reviewed locally and its three human checks are now explicitly accepted; publication remains pending. Docker daemon access is denied and GitHub authentication is invalid in current preflight.

## Desired End State

A developer can start the unchanged frontend, a minimal separate Nest API and a pinned immudb with local-only credentials and durable storage. The API reports availability truthfully and supplies a tested fail-closed admission guard. Disposable verification commands prove synthetic bytes and their proofs remain usable across restart, forced stop/recreation, backup/restore and a specific upgrade. No document feature or production deployment is delivered.

## Key Decisions

| Decision | Choice and rationale | Source |
|---|---|---|
| Scope | Local runnable environment and checks only; product integration belongs to later slices | Roadmap F-02 |
| Frontend | Keep SSR/starter and root npm scripts; isolate backend under `server/` | Active config; plan |
| Backend | NestJS 11, strict TS, own npm lock and compiled Node tests | Selected stack; plan |
| Ledger | immudb 1.12.2, exact image digests, synced writes, no retention/truncation, internal network | Current official release/config; PRD |
| Readiness | Fresh authenticated database probe, bounded failure, global guard; not document verification | NFR-07; F-01; plan |
| Proof tooling | Pinned official Go SDK only in tools; explicit seed/verify and separately retained checkpoint | F-01 trust boundary; upstream client; plan |
| Upgrade | Isolated 1.12.1→1.12.2 rehearsal with synthetic data; older server never exposed/deployed | Plan; upstream release |
| Delivery | Checks-only CI, scoped commits, full review and PR; no deployment/merge | Narrow F-02 scope; workflow |

## Scope and Approach

**In scope:** Compose services, isolated backend configuration, safe local secret generation/provisioning, liveness/readiness and guard tests, sanitized request durations/failure codes, lifecycle/proof fixtures, safe cold restore rehearsal, CI checks and runbook.

**Out of scope:** sign-in/roles, product documents/access logs, production auditor custody or completeness proofs, SPA migration, production hosting/backups/deployments and claims that product latency or all security requirements already pass.

Read configuration/package boundaries first, then admission/diagnostics and their negative tests, then the fixture/checkpoint harness. Keep these dependent parts in one PR. The API uses the pinned REST gateway only for availability; the Go tool validates synthetic proofs, not product authorization. Never mount verifier state into the ledger or API. Normal stop/start preserves data; test cleanup is scoped to newly created disposable projects. Existing credentials, volumes and trust references are never silently reset. Required one-shot provisioning runs in ordinary Compose startup; optional verification tools stay profile-gated. Each Docker context has its own secret/dependency exclusions; runtime images omit test fixtures. Separate verification targets run compiled Go tests and the isolated guarded HTTP fixture from Phase 2; normal API packaging proves that fixture is absent.

## Phases at a Glance

| Phase | Deliverable | Main risk |
|---|---|---|
| 1. Local services | Locked packages/images, Compose, credentials/provisioning | Secret leakage or frontend/compiler regression |
| 2. Readiness | Fresh database probe, global guard, redacted diagnostics | Stale health or bypass mistakenly admits requests |
| 3. Survival checks | Proof fixtures, restart/restore/upgrade tests, checks-only CI | State loss or trust reset disguised as success |
| 4. Review/publication | Full review, final evidence, pushed branch and PR guide | Docker/authentication blockers must remain visible |
| 5. Human verification | Clean setup, failure/recovery and survival walkthroughs | Agent evidence is not human confirmation |

## Prerequisites and Risks

- F-01 contract acceptance is verified in concurrent commit `d76a9d4`, against unchanged reviewed artifacts. F-02 may proceed; F-01 publication remains an independent unfinished obligation, not waived or marked complete.
- Docker access, image/package downloads and working GitHub authentication are necessary for the dependent checks/publication. No live success is inferred from configuration tests.
- Resolve and record exact image digests/platform compatibility during implementation. Preserve immudb license notices; production use/distribution assessment is separate.
- The narrow REST availability interface uses deprecated but present endpoints; isolate and integration-test the pinned gateway. It is not a proof-verifying product adapter.
- A volume/fixture restore is not a production backup strategy or proof of arbitrary power-loss/upgrade safety. The tested upgrade pair does not guarantee future pairs.
- Server timing hooks do not establish the PRD's 10-second target/15-second maximum for real library/preview flows, including the preview-after-transfer boundary and 100 MB files.

## Success Criteria

- Existing frontend and isolated backend checks pass; local startup uses no published ledger ports or committed secrets.
- Failure paths never invoke the guarded test handler, and recovery restores readiness without calling anything a verified document.
- Real pinned-ledger lifecycle checks retain fixture bytes, transaction bindings and cryptographic verification from an existing checkpoint; missing/corrupt state fails visibly.
- Full automated evidence and reviewer guide are published before explicit human checks close the change. Production/product obligations remain clearly downstream.
