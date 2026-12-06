# F-02 verification evidence

## Scope and limits

Local development environment only. No product documents, authorization, access logging, independent production custody or deployment is implemented or certified. Manual checks 5.1–5.3 remain pending; this file is an evidence/runbook package, not a second Progress checklist.

## Development evidence, 2026-12-06

- Node 24.14.0, npm 11.9.0, Docker Engine 29.9.3, Compose 5.7.0, Linux amd64. Docker is available through approved escalation; the initial sandbox denial was not a missing daemon.
- Step 1.1 (`81f7d67`): root/server clean locked installs, both package builds/typechecks, two named configuration tests and local credential-generation test passed. Frontend root lock and SSR setting were preserved.
- Pinned image manifests resolved for immudb 1.12.2 and 1.12.1, Node 24.14.0 Alpine, Go 1.25.0 Alpine and BusyBox 1.37.0 musl. Actual digests are recorded in the checked-in Docker/Compose definitions.
- `docker compose config --quiet`, `docker compose build`, `docker compose --profile tools run --rm ledger-tools test` and `docker compose up --build -d` succeeded. The two compiled Go tests reject privileged/inactive/cross-database probe users and unknown/enabled retention. Repeated `docker compose run --rm ledger-provision` succeeded without changing existing credentials/history.
- The frontend returned the starter page at localhost:3000. The API's real pinned-ledger readiness returned HTTP 200. Only frontend/API loopback ports were published; the ledger uses the internal network and named volume.
- Five named server tests cover configuration, authenticated/read-only probe behavior, denied/malformed/oversized/timed-out/wrong-database responses, global guard handler non-execution/recovery and diagnostic redaction.
- Five Node environment tests cover private/distinct secret generation, non-replacement, default Compose provisioning/isolation, invalid orchestration inputs, timeout/nonzero propagation, refusal to adopt existing projects and verification fixture configuration parity.
- `node scripts/verify-workflow-environment.mjs readiness` passed the live isolated cold-start/denial/recovery scenario. It checks normal-runtime sentinel absence, test-handler invocation counts, wrong password/database denial, and non-destructive repeat provisioning. The fixture uses a unique project, synthetic credentials and ephemeral loopback ports; successful resources are removed, never developer volumes.

## Diagnosed failure

The first isolated run failed because Compose `extends` in the verification override did not inherit the base file's API environment. The fixture exited before binding a port. A focused failing configuration-parity test reproduced this; explicit fixture environment/dependency/network wiring fixed it, and the full readiness rehearsal then passed. This is an implementation/configuration defect caught by required tests, not evidence of a shared workflow defect. The original failed project was retained for diagnosis; no production/developer data was affected.

## Remaining gates

Full cross-phase local implementation review is APPROVED (pass2/3), with four findings fixed. Remote publication/check evidence remains incomplete. The checks-only CI definition exists, but no remote run is observed. Readiness is availability only, never document-integrity verification. Final manual instructions will be completed against the implemented and published revision; no PR/deployment is claimed yet.

## Draft human runbook — Manual 5.1–5.3 (not yet requested or confirmed)

Publication and deployment are not verified. These are local-only draft checks, not
an assertion that a staging/product target is ready. Use the eventual published
revision and report its SHA with each result. Prerequisites: disposable checkout,
Node 24.14.0, Docker Engine/Compose with `!override` support, registry access, free
disk, and unused loopback ports 3000/3001. No product account/data is required.
Never reuse an unknown project or existing `.env`/ledger volume; choose a fresh
explicit project name for manual setup and retain it throughout these commands.
Do not paste generated credentials or full Compose configuration into evidence.

### 5.1 — Starter and truthful readiness

1. In the clean checkout, run `node scripts/init-workflow-environment.mjs`, then
   `docker compose --project-name f02-manual-<unique> build`. Confirm the generator
   refuses a second invocation rather than replacing `.env`.
2. Start only the API with `docker compose --project-name f02-manual-<unique> up -d --no-deps api`.
   `curl -i http://localhost:3001/health/live` should return 200;
   `curl -i http://localhost:3001/health/ready` should return 503 within a bounded wait.
3. Run `docker compose --project-name f02-manual-<unique> up -d`.
   Observe ready becomes 200 after provisioning. Open `http://localhost:3000` and
   confirm the unchanged React Router starter; no document UI/security claims.
4. Confirm `docker compose --project-name f02-manual-<unique> ps` shows only frontend/API
   loopback ports, no ledger host ports. Report the observed statuses and screenshot
   if helpful; do not include credentials. No visual acceptance has been inferred by the agent.

### 5.2 — Denial, diagnostics and recovery

1. With the same manual project healthy, run `docker compose --project-name f02-manual-<unique> stop ledger`.
   Repeat ready/liveness: 503/200, respectively. Inspect `docker compose --project-name
   f02-manual-<unique> logs api`: request IDs, coarse route/status/duration/failure only;
   no passwords, bearer tokens, raw query/body, document or actor data.
2. Run `node scripts/verify-workflow-environment.mjs readiness`. This independently
   disposable project checks the actual test-only guarded handler remains uninvoked
   during failures, recovers afterward, and cannot be served by the runtime API.
   Expect exit 0 and a passed summary. The ordinary API has no protected product route.
3. Run `docker compose --project-name f02-manual-<unique> start ledger`; ready returns
   200. No endpoint should use “Verified” to describe readiness. Report any delay or
   unexpected disclosure. Run `docker compose --project-name f02-manual-<unique> down`
   when done; do not add `--volumes`, so manual ledger history is retained.

### 5.3 — Retained history, restore and upgrade limits

1. Run `node scripts/verify-workflow-environment.mjs durability` and then
   `node scripts/verify-workflow-environment.mjs upgrade`. Expect each to exit 0,
   preserve all original synthetic versions/events, advance checkpoints on verified
   appends, and report deterministic SDK rejection of changed proof bytes.
2. Inspect `.workflow-evidence/durability.json` and `upgrade.json`: source fingerprint,
   pinned image/SDK versions, transaction progression and durations; no secrets.
   Read README's cold restore and failure-diagnosis instructions. Confirm ledger
   and retained state are separate, backups are cold, restore targets are fresh,
   and failure does not silently reset trust or clean evidence.
3. Confirm ordinary manual-project stop/start preserves its named volume. Successful
   automated rehearsals delete only their own disposable volumes; failed rehearsals
   retain project/private-directory identifiers for diagnosis. Cleanup owner is the
   human after diagnosis; never delete developer volumes to make a proof pass.
4. Explicitly acknowledge the limits: synthetic-only evidence, specific upgrade pair,
   no hardware-power-loss guarantee, no production backup/custody certification, and
   actual document authorization/access logging/latency acceptance remain downstream.

Current-project automated E2E recommendations are the three scenario commands above
(or `all`, which also covers dirty packaging). Unit/specification commands are in
README. These instructions do not imply CI, deployment, human code approval or
Manual acceptance; all three canonical Manual rows remain unchecked.


## Phase 3 evidence (2026-12-06)

- Pinned Go SDK fixture now explicitly enrolls only during seed; six compiled tests
  reject missing/corrupt state, wrong database/endpoint/server UUID, rollback/hash
  conflicts, returned-byte/transaction mismatch, privileged probe users and retention.
  The live negative fixture wraps the actual SDK service response to alter one byte
  and requires `ErrCorruptedData`; a bounded delayed service must return the timeout.
- Dirty-context packaging passed for both actual `.dockerignore` files using only
  synthetic sentinels. Source remained available; local env, dependencies, stale
  output and evidence were absent from exported build inputs. Normal runtime excludes
  compiled test sources and the ordinary API's sentinel route returns 404.
- Initial durability run passed in 62.8s; initial upgrade passed in 47.3s with seed
  checkpoint tx3 then verified append tx4. These were preliminary, superseded by the
  final full-run evidence below after added timeout/failed-provisioning assertions.
- Initial `all` entrypoint failed with exit13 because its dynamic packaging import
  formed a top-level-await cycle. Removing the packaging module's static back-edge
  and passing the executor explicitly fixed that failure. No Docker project/data
  was created by the failed all-mode entrypoint. This was caught by the final gate,
  not a supported shared-workflow defect; no skill/rule was changed.
- Final frontend typecheck/build, server typecheck/build+five named tests, 70 F-01
  tests, five environment tests, and the F-01 specification checker passed locally.
  The unchanged root/server npm locks and installed dependency graph reuse the
  successful locked installs from step1.1; Docker builds also execute `npm ci`.
- Workflow action pins were resolved from official tag refs: checkout v7.0.1 and
  setup-node v7.1.0. See [checkout releases](https://github.com/actions/checkout/releases)
  and [setup-node releases](https://github.com/actions/setup-node/releases). Workflow
  has contents:read, no persisted checkout credentials, no production secrets/deploy.
- Remote preflight refresh: SSH `origin/main` matches recorded f4aaa996, feature branch
  absent. GitHub API authentication still invalid; PR/remote CI unobserved, not waived.

### Final local full-run evidence

`node scripts/verify-workflow-environment.mjs all` exited 0 on input SHA-256 `bda96bbab91de69a3a9bdadfa23685d7cc801990273f18dd7fd4e784c5b7d851`. The runner hashes sorted Git-tracked/unignored paths and bytes, excluding change/foundation documentation, README and AGENTS; it checks inputs did not change during each scenario. All runtime/config/test/lock/workflow inputs are covered. Sanitized reports are locally available under ignored `.workflow-evidence/`; this summary, not private fixture data, is committed.

| Scenario | Duration | Observed result |
|---|---:|---|
| packaging | part of all | Both dirty contexts exclude harmless secret/dependency/output sentinels |
| readiness | 45.261s | Cold/failure/recovery; bad credentials/database; failed required provisioner prevents normal API startup |
| durability | 26.970s | Seed tx3; restart tx4; SIGKILL/recreation tx5; cold fresh-volume restore tx6; original entries/proofs retained |
| upgrade | 14.779s | Pinned 1.12.1 seed tx3 → 1.12.2 verified append tx4; original entries/proofs retained |

Both survival modes reject deterministic altered proof bytes and a delayed transport through the actual SDK verification entrypoint. Successful fixture resources were cleaned; no developer volumes removed. All commands ran from the repository root on Linux x64, Node24.14.0, Docker29.9.3/Compose5.7.0. Image digests are recorded in the manifests and safe local reports. No remote CI, human acceptance or deployment is claimed.


## Post-review final evidence

Substantive reviewed revision `b5278f4`, input SHA-256
`2c3589c900ce46acc9d3d0f144f989d2b56117d9ac5ac56282602c5a97c76107` supersedes
the earlier full-run fingerprint above. On the same Node/Docker/platform/image pins,
all-mode run `cf027d06-77de-4696-82d7-bd1af6bd0eca` passed at
2026-12-06T14:25:19Z: readiness45.668s, durability27.194s, upgrade14.775s.
Transaction progression is unchanged. Corrupt immutable anchors now fail SDK
consistency verification both at enrollment and after current-checkpoint advancement;
normal persisted trust is never rolled backward. Six Go tests passed; the live
proof/anchor/timeout negatives ran in both survival modes.

Five server tests and strict server typecheck/build passed after extending real
HTTP handler-count assertions to every malformed/denied/timeout path. Seven Node
environment tests passed, including latest-attempt evidence failure replacement and
stalled HTTP-body deadline. The frontend build/typecheck and 70 F01 tests/checker
reuse the unchanged-input successful final development gate. Default Compose stack
was also rebuilt/reprovisioned successfully without deleting its ledger volume;
API readiness returned200 and the compiled default tool ran all six tests.

Both independent reviewers rechecked the fixes and found no unresolved issue.
Current input fingerprints were independently recomputed. Review outcome is agent
analysis, not human acceptance. Reports now carry attempt IDs/times and invalidate
prior success before work; passed is written only after cleanup. Required remote CI,
PR/guide publication and deployment remain unverified. Draft human steps above are
not yet a completed publication/manual handoff.


## Handoff state and retained local artifacts

Following explicit user approval on 2026-12-06, the non-force feature-branch push
succeeded; remote HEAD was verified as `d9a9baad795fcec496e6bc4d0e804023f1efff61`.
The earlier export-approval blocker is resolved. No PR or remote CI result is
verified; invalid GitHub API authentication still blocks PR/guide publication.
Manual5.1–5.3 remain draft until the required publication/CI handoff is complete.
Runtime inputs and local review evidence are unchanged.

The ordinary `foliotrace-local` frontend/API/ledger stack remains running on loopback
3000/3001 with its named ledger volume preserved. `.env` is ignored, private0600,
and generated only for local use. Ordinary `docker compose down` stops it without
removing data. The first diagnosed readiness fixture
`f02-test-9cf6f6d1-8af3-4213-ac6e-afc4b04bdf62` was retained (no seeded ledger); its API container was stopped after label verification,
not deleted. Its
private temporary directory remains for diagnosis and must not be published.
Successful later isolated runs removed only their own resources. Safe JSON evidence
remains under ignored `.workflow-evidence/`; it contains no credentials/ledger data.
