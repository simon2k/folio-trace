# Durable, ready workflow environment — implementation plan

## Overview

Deliver roadmap F-02: a reproducible **local development and verification environment** in which later protected workflows can exercise ledger readiness, committed-history survival and failure diagnostics. This is one coherent environment outcome, not a document feature or a production launch. Requirements: PRD NFR-02, NFR-06, NFR-07 and the measurement foundation for NFR-08.

## Current State Analysis

Evidence inspected at base `f4aaa9966b8d82b209ffbb0c20352d2c406391dd`:

- `package.json:5–27` supplies only frontend dev/build/start/typecheck; NestJS and a ledger client are absent. `app/routes.ts:3` exposes only the starter home page.
- `react-router.config.ts:3–7` enables SSR. `Dockerfile:1–22` builds/serves that frontend using a floating Node 24 image. Keep the rendering mode and starter behavior; the separate Nest API is not the React Router server.
- `tsconfig.json:2–7` includes all TypeScript recursively: adding a backend without excluding its subtree would mix its compiler/decorator/module configuration into the frontend check.
- `.tool-versions:1` pins Node 24.14.0. `.dockerignore` currently omits neither `.git` nor secrets. No Compose definition, backend, ledger persistence harness or `.github/workflows/` exists.
- `context/foundation/roadmap.md:77–88` defines F-02 and F-01 as its prerequisite. `context/foundation/prd.md:109–115` requires indefinite retention, restart/upgrade survival, startup admission blocking and the 10-second target/15-second upper limit for actual library/preview flows.
- `context/foundation/integrity-evidence-contract.md:3–13,31–35,47–55` distinguishes specification checks from runtime security and requires independently held trust references and three delivery gates. Readiness is an additional availability prerequisite, never any of those gates.
- F-01's saved implementation review is APPROVED. During plan review the user confirmed acceptance; commit `d76a9d4` records all Manual rows 4.1–4.3 accepted against the unchanged reviewed `ce7eae4` artifacts. The substantive evidence-contract prerequisite is satisfied for F-02 implementation. F-01 publication criterion 3.3 remains separately unfinished and is not waived; this plan does not declare its whole lifecycle complete.

Preflight: Node 24.14.0/npm 11.9.0 and Compose 5.7.0 are installed. Docker daemon access was denied; GitHub authentication is invalid and remote inspection failed on DNS. These are execution/publication prerequisites to resolve, not reasons to substitute static checks for integration evidence. No Jira issue is supplied.

## Desired End State

A developer generates local-only credentials, builds and starts the unchanged frontend, a separate minimal Nest API and immudb from checked-in manifests/locks. The API exposes liveness and readiness; its reusable global admission guard cannot call a protected handler until an authenticated probe of the configured database succeeds. A stopped, unreachable, wrong or malformed ledger fails closed with bounded latency and sanitized diagnostics. There are **no document/content/log routes** yet.

A separate test-only tool commits synthetic bytes, retains a checkpoint outside the ledger/API, and verifies the same committed entries/proofs after restart, forced stop/recreation, backup/restore and an explicit version upgrade. Negative tests cannot succeed by silently re-enrolling or clearing the checkpoint. Reproducible commands and checks-only CI capture evidence; health success is never called document verification or production readiness.

## What We Are NOT Doing

- Authentication, admission lists, roles, document upload/preview/download, product access-event storage, user library or receipts; those belong to S-01 onwards.
- Complete F-01 adversarial proof/custody/completeness implementation, a production verifier, or inventing a TypeScript cryptographic verifier. The Go SDK is only a disposable verification tool, not a second application backend.
- SPA conversion, frontend re-scaffolding, unrelated dependency upgrades or UI redesign.
- Production hosting, TLS/domain/secrets provisioning, production deployment automation, scheduled backups, HA, retention certification or an upgrade guarantee for arbitrary version pairs. Existing auto-deploy policy remains future work; this PR creates no deployment job.
- Claiming NFR-08 is met by a health endpoint or server timer. Actual library request timing and preview timing after transfer, across supported files up to 100 MB, remain consuming-slice acceptance checks.

## Implementation Approach and Review Units

Read units in phase order: (1) isolated packages/configuration and durable storage → (2) readiness/guard and failure tests → (3) fixture/checkpoint harness and lifecycle assertions. Keep tests with the invariant they prove. One PR is appropriate because the service skeleton without the runtime survival checks would not deliver this outcome. No independent product subsystem or unrelated cleanup is included.

- Preserve root npm commands and lockfile. Add `server/` as an isolated npm package with its own lock, strict TypeScript configuration and NestJS 11 dependencies pinned to concrete compatible versions at install. Use the existing Node test runner against compiled server tests; do not introduce a second JS test framework. Scope the root TypeScript include/exclude to avoid server sources/builds. Do not convert the repository to workspaces.
- Pin immudb **1.12.2** and resolved image digests, Node **24.14.0** images, and the Go toolchain image compatible with the upstream `go 1.25.0` requirement. Record exact manifests/digests in Compose/Dockerfiles and evidence, not `latest`. Verify registry availability and platform before accepting them; inability to resolve/build is a blocker, not permission to fall back silently. Use upstream 1.12.1 only inside the isolated upgrade rehearsal; it is not the default/deployable service.
- Use a narrow Node `fetch` REST adapter for availability, not proofs: pinned schema provides `/api/login` (base64 credential fields), `/api/db/use/{databaseName}` (new database token), and `/api/db/state` (database, uint64 transaction ID, digest). Login/use-database are deprecated but present in 1.12.2; isolate them behind the probe interface and integration-test the exact pinned gateway. Do not assume v2 document session headers work for the older KV gateway. Authenticated database selection and a structurally valid matching current state, not TCP/global health alone, establish readiness. Treat uint64 fields losslessly; handle an empty database according to the pinned schema, not a guessed nonempty hash requirement. No cryptographic verification claim attaches to this response.
- Use the official Go client pinned at `github.com/codenotary/immudb v1.12.2` in `tools/ledger-fixture/` for provisioning and test-only verified writes/reads. Keep it outside server runtime. Separate admin provisioning from read-only readiness credentials; application container never receives admin or fixture writer credentials.
- Compose uses an internal ledger network, no host-published ledger/console/metrics ports, loopback-only frontend/API ports and a named volume at `/var/lib/immudb`. Enable authentication and synced durability explicitly; disable development defaults, unused PostgreSQL listener and retention/truncation. Do not assume the stock container includes a shell/curl: upstream uses `scratch` and its own immuadmin healthcheck. Compose dependency order is a startup convenience; the API guard remains authoritative after startup and on direct API calls.

## Development Workflow

Reuse `codex/durable-ready-workflow-environment`, base `main` at the recorded starting commit. Validate and automatically commit each coherent artifact/implementation/fix step with explicit paths. Do not include unrelated edits. Development is followed by `/10x-impl-review durable-ready-workflow-environment --auto-fix`, full final checks, push and PR creation with the reviewer guide, then final human verification. No automatic merge/deploy. Authentication failures block publication only; denied Docker access blocks live evidence and readiness claims. Preserve the F-01 dependency decision through handoff. No Jira criteria apply.

## Phase 1: Reproducible local services

### Changes Required

**Existing:** `Dockerfile`, `.dockerignore`, `.gitignore`, `tsconfig.json`, `README.md`. **New:** `server/package.json`, `server/package-lock.json`, `server/tsconfig.json`, `server/Dockerfile`, `server/.dockerignore`, `server/src/main.ts`, `server/src/app.module.ts`, `server/src/config.ts`, `compose.yaml`, `.env.example`, `scripts/init-workflow-environment.mjs`, `scripts/workflow-environment.test.mjs`, `tools/ledger-fixture/{Dockerfile,go.mod,go.sum,main.go,main_test.go,verify-entrypoint.sh}`.

**Intent:** Run separate frontend/API/ledger services reproducibly without disturbing the starter or committing secrets. Put the backend skeleton and configuration under their own package/compiler boundary. Add an unprofiled one-shot `ledger-provision` service that creates the named database and a read-only probe account; reserve the `tools` profile for optional verification commands. Test fixture writers exist only in isolated verification environments.

**Contract:** Root commands still work. `server` scripts `build`, `typecheck`, `test`, `start` compile strict TypeScript with Nest decorator metadata and run compiled Node tests. `init-workflow-environment.mjs` writes ignored `.env` only when absent, generates distinct random credentials, never prints them or replaces existing credentials, and offers no destructive reset. `.env.example` contains inert placeholders; startup rejects missing/placeholders. `.dockerignore` excludes Git, secrets, verifier evidence, server dependencies/dist and local data from image contexts without excluding required manifests. The server Docker build context is `server/`, so add `server/.dockerignore` with context-relative exclusions for local `node_modules`, `dist`, environment/secret files and temporary evidence; the root ignore does not apply there. Keep source, manifests and test sources available to build/test stages, but copy only application output and production dependencies into the runtime stage. Add a dirty-context packaging regression using harmless sentinel local env/output files: excluded files must not enter the build inputs/runtime, and locally installed host dependencies must not replace the locked install. Never use real credentials as test sentinels. Frontend packaging stays compatible with existing SSR.

Build `tools/ledger-fixture/Dockerfile` with separate `runtime` and `verification` targets from the same locked sources. The runtime target runs the compiled fixture tool with `provision` and is used by `ledger-provision`. The verification target additionally contains a compiled `go test -c` binary and `verify-entrypoint.sh`: `ledger-tools test` dispatches that binary and propagates its exit status; other arguments dispatch the fixture CLI. The optional `ledger-tools` Compose service selects this target. No Go compiler/package download or invented CLI test command is required at container execution time. The provisioner authenticates to the configured existing ledger, creates only missing intended database/account resources, verifies existing permissions and fails on conflicting configuration rather than dropping/resetting data, passwords or users. Repeated `up`/provision preserves history. The API depends on the unprofiled provisioner with `condition: service_completed_successfully`, so plain `docker compose up --build -d` includes its prerequisite. Test that failed provisioning prevents normal API startup, while an API started directly with dependencies bypassed still fails readiness safely when the ledger is missing/unavailable. Configuration tests assert that the required provisioner is not profile-gated and that optional tools are not started by ordinary `up`. Normal `down` never removes volumes; no application command deletes entries, enables retention or truncates history. Document generated credentials as local-only, not production secret handling.

### Success Criteria

#### Automated Verification:
- Clean installs and isolated builds pass: `npm ci`, `npm --prefix server ci`, `npm run typecheck`, `npm run build`, `npm --prefix server run typecheck` and `npm --prefix server run build`.
- Configuration and provisioning tests pass: `node --test scripts/workflow-environment.test.mjs` and `docker compose --profile tools run --rm ledger-tools test`.
- With generated local credentials, `docker compose config --quiet` and `docker compose up --build -d` succeed; only frontend/API loopback ports are published, ledger data persists in its named volume and the existing frontend responds.

## Phase 2: Fail-closed readiness and bounded diagnostics

### Changes Required

**New:** `server/src/ledger/ledger-probe.ts`, `server/src/health/health.controller.ts`, `server/src/readiness/readiness.guard.ts`, `server/src/diagnostics/request-diagnostics.ts`, `server/test/{readiness,diagnostics}.test.ts`, `server/test/fixture-server.ts`, `compose.verify.yaml`, `scripts/verify-workflow-environment.mjs`. **Update:** server module/bootstrap/config, Compose and orchestration tests.

**Intent:** Expose a truthful availability signal and a tested admission primitive that future protected workflows inherit, including direct API calls and dependency loss after a successful start.

**Contract:** `GET /health/live` means the process is alive; `GET /health/ready` returns 200 with a minimal ready status only after a fresh authenticated configured-database probe, otherwise 503 with a stable generic not-ready code. Never return credentials, state hashes, database names or a Verified label to callers. Invalid static configuration fails startup clearly. Probe timeout is 2 seconds total across its calls (not 2 seconds per call); cap response bytes and reject malformed or wrong-database responses. No cached success admits requests after a failed/unknown check. Reauthenticate after expiration/restart; bounded probe failure is recoverable, not an infinite boot hang. Do not mutate ledger data to answer readiness.

Register a global Nest guard that bypasses only explicitly marked liveness/readiness handlers, not broad URL prefixes. It performs the same fresh readiness check before any future non-health handler. In a test-only Nest module, mount a guarded sentinel handler and prove its invocation count remains zero on all failure paths and increments when ready. Add `server/test/fixture-server.ts` as an explicit executable entrypoint that composes the production guard/probe with that test-only module. A separate server Docker `verification` target includes this compiled entrypoint and test dependencies; the normal `runtime` target cannot import or serve it. Introduce `compose.verify.yaml` in this phase: an isolated verification service starts the fixture entrypoint against the fixture ledger and exposes only an ephemeral loopback test port. The readiness orchestrator calls it and checks invocation counts across failures/recovery; it also checks the ordinary API returns 404 for the sentinel path. Never expose the fixture through normal Compose startup or add arbitrary ledger read/write endpoints. A successful guard is not authorization, integrity or audit recording, and cannot replace per-operation handling of a failure occurring after the probe.

Diagnostic records allowlist generated request ID, known route template, method, status, monotonic duration and coarse failure class; exclude raw URLs/query/body/headers, actor/file information, tokens and upstream errors. Test redaction with secret-like inputs and failures. State-transition diagnostics should not flood logs with repeated stack traces. This supplies server-side timing hooks only; document the separate browser timing boundary required by NFR-08 in S-04/S-10.

The orchestrator owns unique `f02-test-*` Compose project names and fixture volumes, refuses arbitrary/existing developer project names, uses bounded waits with explicit exit status, and never resets/destroys volumes on failure. `readiness` includes ledger-not-started, bad credentials/database, healthy→unavailable→healthy and guarded HTTP negative tests. It uses disposable overrides, not edits to the developer's `.env`. Test command injection/argument handling, timeout/nonzero propagation and cleanup scope without Docker in unit tests.

### Success Criteria

#### Automated Verification:
- `npm --prefix server test` passes readiness, guard, recovery, timeout and diagnostic-redaction tests, including a real HTTP test-only guarded handler that is never invoked when readiness fails.
- `node scripts/verify-workflow-environment.mjs readiness` passes cold-start, wrong credentials/database, stopped-ledger, recovery and direct-API denial checks against an isolated Compose project.

## Phase 3: History survival and repeatable verification

### Changes Required

**Update:** `tools/ledger-fixture/{main.go,main_test.go,go.mod,go.sum,Dockerfile,verify-entrypoint.sh}`, `scripts/{verify-workflow-environment.mjs,workflow-environment.test.mjs}`, `compose.yaml`, `compose.verify.yaml`, `README.md`, `AGENTS.md`. **New:** `context/changes/durable-ready-workflow-environment/verification.md`, `.github/workflows/verify.yml`.

**Intent:** Prove actual acknowledged synthetic history and proof availability survive the lifecycle operations; provide commands downstream slices can extend without confusing synthetic fixtures with document acceptance.

**Contract:** Tool commands `seed` and `verify` are distinct. Seed creates multiple synthetic versions/event-shaped entries, waits for committed writes using verified SDK operations, and saves exact bytes/digests, transaction IDs and database/server identity plus a trusted test checkpoint. A separate verifier-state volume is mounted only in tools, never in the ledger or API. Trust enrollment is explicit for an isolated test run; this is not independently governed production custody. Verify requires the existing manifest/checkpoint and fails if missing, corrupt, wrong identity, conflicting, or a claimed current state predates the retained checkpoint. It checks each original entry at its recorded transaction using SDK inclusion/consistency validation, not just string equality or TCP health; appends/reverifies a new entry after recovery without replacing higher trusted state. Checkpoint updates occur only after successful validation, preserve the pre-transition anchor for evidence, and must not silently bootstrap on a new endpoint/server UUID. Historical reads remain legal without rolling back current trust.

Test invalid proofs with a deterministic SDK service test double or captured synthetic proof mutation, plus lost/corrupt state, database mismatch, returned-byte mismatch, transport timeout and lower/conflicting current checkpoint. Ensure a fresh process loads the persisted state. SDK verification success alone cannot establish event completeness, identity accuracy, independent production custody or the full F-01 threat model.

`durability` runs graceful restart, forced process termination and container recreation on the **same** ledger volume, then verifies from a fresh tool process using the pre-operation state. For cold backup, stop writers/server, copy the complete ledger volume to a separate disposable archive/volume, retain verifier state separately, restore to a fresh isolated volume and verify before resuming writes. Never copy a live directory as a valid backup. No automatic rollback of production or developer data. Preserve failed fixture/evidence volumes and print sanitized identifiers/instructions; successful cleanup removes only volumes created by that invocation. Do not run `down -v` on the ordinary project.

`upgrade` seeds on the pinned 1.12.1 fixture server, records checkpoint/backup, stops it, runs 1.12.2 on the same isolated data volume and verifies old entries plus a new append from retained state. Both image digests and SDK version appear in evidence. The older vulnerable server is confined to the internal disposable network, has no published ports and no real data. A failed upgrade leaves the fixture and backup intact; restore the pre-upgrade backup into a new volume for diagnosis rather than downgrading an already-mutated directory. This rehearses this pair only, not future compatibility. Retention remains disabled for both.

CI is checks-only on pull requests/main: pinned Node setup, separate locked installs/build/typechecks/tests, the existing F-01 checker/tests and all isolated environment modes on a Docker-capable runner. Use minimal read permissions, no production secrets, no deploy step, and bounded timeouts. Sanitize and record command outcomes, code/input fingerprint, platform, images/digests, scenario/transaction evidence and durations in verification evidence; never upload credentials, raw database volumes or tokens. The wrapper must fail if any scenario fails, not turn unavailable Docker into a successful skipped run. `verification.md` carries observed evidence and the final manual runbook, not a second Progress checklist. Update README and AGENTS.md command/layout facts if the implemented scripts differ from today's scaffold; no changes to PRD/F-01 acceptance policy or roadmap completion claims.

### Success Criteria

#### Automated Verification:
- `docker compose --profile tools run --rm ledger-tools test` and `node --test scripts/workflow-environment.test.mjs` pass proof/checkpoint failure and safe orchestration tests.
- `node scripts/verify-workflow-environment.mjs durability` proves acknowledged fixture bytes, transaction bindings and cryptographic verification survive restart, forced stop/container recreation and cold backup/restore with the previously retained verifier state.
- `node scripts/verify-workflow-environment.mjs upgrade` proves the isolated pinned 1.12.1-to-1.12.2 rehearsal retains existing history/proofs and permits a new verified append; failed verification exits nonzero without resetting trust or touching developer volumes.
- `node scripts/verify-workflow-environment.mjs all` plus `npm --prefix server test`, both application typechecks/builds, `node --test scripts/verify-integrity-contract.test.mjs` and `node scripts/verify-integrity-contract.mjs` pass on final inputs; local instructions and the checks-only CI workflow invoke the same gates.

## Phase 4: Implementation Review and Publication

Review the complete diff against the recorded base, not only the last phase. Save `reviews/impl-review.md` and an evidence-backed reviewer guide covering configuration/secrets → admission → survival/checkpoint tests. Include all changed paths, reproducible commands, exact tested versions, failures/unrun checks and manual actions. Repair authentication and verify remote head/base before push/PR; do not mutate GitHub credentials or push main. A draft PR for required CI is not completed publication.

### Success Criteria

#### Automated Verification:
- Run `/10x-impl-review durable-ready-workflow-environment --auto-fix`; validate and commit each in-scope fix and save a current full cross-phase review report.
- Account for every required automated check on final reviewed inputs with command, revision/fingerprint, runtime/image versions and result; unrun Docker or CI checks remain explicit blockers, not skips counted as passes.
- Push all change commits to the dedicated branch and create or update the matching head/base PR with an evidence-backed reviewer guide; verify its URL, guide and required remote checks. Never merge automatically.

## Phase 5: Manual Verification

After review and publication, provide the PR and runbook with actual environment prerequisites, disposable-data side effects, expected results and safe cleanup. Human verification is independent of agent review/CI. Do not mark any item complete without explicit revision-relevant confirmation.

### Success Criteria

#### Manual Verification:
- From the published revision, follow the local runbook on a clean disposable environment; confirm the unchanged starter loads and readiness moves from 503 to 200 only when the configured ledger/database is usable.
- Stop the isolated ledger, exercise readiness and the documented test-only admission check, then restore it; confirm denied execution, bounded redacted diagnostics and successful recovery without any claim that a document is Verified.
- Run the documented durability and upgrade rehearsals, inspect retained fixture evidence and restore instructions, and confirm ordinary stop/start never deletes ledger/checkpoint data; acknowledge that production backup/custody and actual product latency/security remain downstream work.

## Risks, Migration and Verification Strategy

No existing application database or product data is migrated. The new environment stores only local/synthetic data; preserve any existing volumes and fail rather than adopting an unknown volume. Runtime image updates and nested package locks are necessary environment inputs, not permission for unrelated frontend upgrades. The Go tool adds a build dependency solely to avoid bespoke cryptography; server/frontend remain TypeScript. immudb 1.12.2 carries BUSL-1.1 terms: preserve required notices and assess production distribution/use separately; do not assume Apache licensing from older documentation.

Run focused server/orchestration/tool tests with each behavior step. Final cross-phase checks include both package builds/typechecks, F-01 regression checks, actual Docker lifecycle tests and required CI before ready-for-review claims. Docs-only planning needs path/structure/Phase–Progress checks, not a repeat application build. Reuse tests only with inspectable unchanged input/runtime fingerprints. Hardware power-loss, storage corruption under every failure mode, production restore access and indefinite operational retention are not proven by a single-container kill test; document those limits and require later operational validation. Resource and storage growth remain visible; no cleanup policy may silently violate indefinite product retention.

## References

Existing repository sources: `context/foundation/{prd,roadmap,tech-stack,integrity-evidence-contract}.md`, `context/changes/integrity-evidence-contract/{change,plan,verification}.md`, `package.json`, `tsconfig.json`, `Dockerfile`, `.tool-versions`, `react-router.config.ts`, `app/routes.ts`.

Official sources checked 2026-12-06 (version-specific source takes precedence over current general docs):

- [immudb 1.12.2 release](https://github.com/codenotary/immudb/releases/tag/v1.12.2): security hardening; target runtime, not an arbitrary older pin.
- [Pinned API schema](https://raw.githubusercontent.com/codenotary/immudb/v1.12.2/pkg/api/schema/schema.proto): Login/UseDatabase/CurrentState gateway contract; checked directly after web rendering failed.
- [Pinned Go client](https://raw.githubusercontent.com/codenotary/immudb/v1.12.2/pkg/client/client.go): verified read/write and state-service interfaces; use/test the official implementation instead of implementing cryptography in TS.
- [Pinned container](https://raw.githubusercontent.com/codenotary/immudb/v1.12.2/Dockerfile) and [Go module](https://raw.githubusercontent.com/codenotary/immudb/v1.12.2/go.mod): data directory, scratch image/defaults and build requirement.
- [License](https://raw.githubusercontent.com/codenotary/immudb/v1.12.2/LICENSE): versioned terms, no blanket production-license conclusion here.
- [Backup guidance](https://immudb.io/docs/production/backup/): durable/synced operation and backup/restore concepts; this plan deliberately uses stopped-volume fixture copies.
- [Compose startup ordering](https://docs.docker.com/compose/how-tos/startup-order/): ordering/health conditions do not replace ongoing application readiness checks.
- [Nest first steps](https://docs.nestjs.com/first-steps): separate Nest application structure and build boundary.

## Progress

> Convention: `- [ ]` pending, `- [x]` done. Append ` — <commit sha>` when a step lands. Step IDs/titles are stable.

### Phase 1: Reproducible local services

#### Automated

- [x] 1.1 Clean installs and isolated builds pass: `npm ci`, `npm --prefix server ci`, `npm run typecheck`, `npm run build`, `npm --prefix server run typecheck` and `npm --prefix server run build`. — 81f7d67
- [x] 1.2 Configuration and provisioning tests pass: `node --test scripts/workflow-environment.test.mjs` and `docker compose --profile tools run --rm ledger-tools test`. — 4f80fbb
- [x] 1.3 With generated local credentials, `docker compose config --quiet` and `docker compose up --build -d` succeed; only frontend/API loopback ports are published, ledger data persists in its named volume and the existing frontend responds. — 4f80fbb

### Phase 2: Fail-closed readiness and bounded diagnostics

#### Automated

- [x] 2.1 `npm --prefix server test` passes readiness, guard, recovery, timeout and diagnostic-redaction tests, including a real HTTP test-only guarded handler that is never invoked when readiness fails. — 4f80fbb
- [x] 2.2 `node scripts/verify-workflow-environment.mjs readiness` passes cold-start, wrong credentials/database, stopped-ledger, recovery and direct-API denial checks against an isolated Compose project. — 4f80fbb

### Phase 3: History survival and repeatable verification

#### Automated

- [x] 3.1 `docker compose --profile tools run --rm ledger-tools test` and `node --test scripts/workflow-environment.test.mjs` pass proof/checkpoint failure and safe orchestration tests. — 511b02d
- [x] 3.2 `node scripts/verify-workflow-environment.mjs durability` proves acknowledged fixture bytes, transaction bindings and cryptographic verification survive restart, forced stop/container recreation and cold backup/restore with the previously retained verifier state. — 511b02d
- [x] 3.3 `node scripts/verify-workflow-environment.mjs upgrade` proves the isolated pinned 1.12.1-to-1.12.2 rehearsal retains existing history/proofs and permits a new verified append; failed verification exits nonzero without resetting trust or touching developer volumes. — 511b02d
- [x] 3.4 `node scripts/verify-workflow-environment.mjs all` plus `npm --prefix server test`, both application typechecks/builds, `node --test scripts/verify-integrity-contract.test.mjs` and `node scripts/verify-integrity-contract.mjs` pass on final inputs; local instructions and the checks-only CI workflow invoke the same gates. — 511b02d

### Phase 4: Implementation Review and Publication

#### Automated

- [x] 4.1 Run `/10x-impl-review durable-ready-workflow-environment --auto-fix`; validate and commit each in-scope fix and save a current full cross-phase review report. — e16319a
- [ ] 4.2 Account for every required automated check on final reviewed inputs with command, revision/fingerprint, runtime/image versions and result; unrun Docker or CI checks remain explicit blockers, not skips counted as passes.
- [ ] 4.3 Push all change commits to the dedicated branch and create or update the matching head/base PR with an evidence-backed reviewer guide; verify its URL, guide and required remote checks. Never merge automatically.

### Phase 5: Manual Verification

#### Manual

- [ ] 5.1 From the published revision, follow the local runbook on a clean disposable environment; confirm the unchanged starter loads and readiness moves from 503 to 200 only when the configured ledger/database is usable.
- [ ] 5.2 Stop the isolated ledger, exercise readiness and the documented test-only admission check, then restore it; confirm denied execution, bounded redacted diagnostics and successful recovery without any claim that a document is Verified.
- [ ] 5.3 Run the documented durability and upgrade rehearsals, inspect retained fixture evidence and restore instructions, and confirm ordinary stop/start never deletes ledger/checkpoint data; acknowledge that production backup/custody and actual product latency/security remain downstream work.
