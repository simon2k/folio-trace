<!-- IMPL-REVIEW-REPORT -->

# Implementation Review: Durable, ready workflow environment

- **Plan**: `context/changes/durable-ready-workflow-environment/plan.md`
- **Scope**: Full development phases 1–3; review/publication/manual gates inspected, not recursively executed.
- **Date**: 2026-12-06
- **Base/head**: `f4aaa9966b8d82b209ffbb0c20352d2c406391dd` → `511b02d`
- **Input fingerprint**: `bda96bbab91de69a3a9bdadfa23685d7cc801990273f18dd7fd4e784c5b7d851`
- **Review passes**: 1/3 cumulative
- **Stop reason**: None; bounded automatic in-scope fixes follow.
- **Verdict**: NEEDS ATTENTION
- **Findings**: 0 critical, 4 warnings, 0 observations

## Verdicts

| Dimension | Verdict |
|---|---|
| Plan Adherence | WARNING |
| Scope Discipline | PASS |
| Safety & Quality | WARNING |
| Architecture | PASS |
| Pattern Consistency | PASS |
| Success Criteria | WARNING |

## Findings

### F1 — Guarded HTTP negatives do not cover every probe failure

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped.
- **Dimension**: Plan Adherence
- **Location**: `server/test/readiness.test.ts:65–91`
- **Detail**: Real guarded-handler counters are asserted only on authentication denial, while wrong-database/malformed/oversized/stalled responses are probe-only tests. The plan explicitly calls for handler non-execution on all failure paths.
- **Fix**: Parameterize the existing guarded HTTP test across all fake-ledger failures, assert unchanged count and recovery.
- **Decision**: FIXED — parameterized real HTTP guard across denied/wrong-db/malformed/oversize/stall; unchanged handler count and recovery asserted. Server five named tests (guard test 4.1s) and strict typecheck passed.

### F2 — Failed reruns can leave apparently current passed evidence

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped.
- **Dimension**: Success Criteria
- **Location**: `scripts/verify-workflow-environment.mjs:173–181`
- **Detail**: Passed evidence is written before cleanup, and a later same-input failure neither invalidates nor replaces the previous report. A current-looking passed JSON can outlive a failed run.
- **Fix**: Invalidate all requested mode reports before work, write explicit running/failed states with run/time identity, and publish passed only after successful cleanup. Add evidence-lifecycle regression.
- **Decision**: FIXED — every attempt invalidates prior success before work, records run/time identity, records failure, and publishes success only after cleanup. All-mode invalidates child reports first. Seven Node tests pass, including success→running→cleanup-failure evidence regression.

### F3 — Progressed checkpoints do not validate the retained anchor hash

- **Severity**: ⚠️ WARNING
- **Impact**: 🔎 MEDIUM — real tradeoff; pause to reason through it.
- **Dimension**: Safety & Quality
- **Location**: `tools/ledger-fixture/fixture.go:88,218–225`
- **Detail**: A 32-byte changed anchor hash is rejected while anchor/current transactions are equal, but accepted once current advances. Verification proves only current trust and entries, not the retained pre-transition anchor. Current checkpoint verification remains valid, but the explicit corrupted-retained-evidence guarantee is incomplete.
- **Fix**: Validate the retained anchor transaction through the official SDK against sealed current trust and compare its transaction hash before any append/checkpoint update; add a post-advancement corrupt-anchor regression.
  - Strength: Preserves historical-read legality and the immutable evidence anchor using existing SDK cryptography.
  - Tradeoff: One extra historical proof request per verification.
  - Confidence: HIGH — the pinned SDK exposes verified transaction reads and canonical transaction-header hashing.
  - Blind spot: Production custody remains explicitly out of scope.
- **Decision**: FIXED — the decoded anchor initializes temporary sealed SDK state; VerifiedTxByID proves continuity to the retained current checkpoint and its resulting trusted tx/hash must match. Normal current state is restored, never persisted backward. Live negative flips anchor hash before and after checkpoint advancement and requires SDK ErrCorruptedData. Six Go tests and all Docker scenarios pass.

### F4 — Direct assertion fetches lack the orchestration deadline

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped.
- **Dimension**: Safety & Quality
- **Location**: `scripts/verify-workflow-environment.mjs:55–64`
- **Detail**: Three direct assertion fetches bypass the bounded signal used in waitHttp. An accepted connection that stalls can hang the local runner beyond its promised bound.
- **Fix**: Use a shared bounded fetch helper for every HTTP request and test a stalled response.
- **Decision**: FIXED — every HTTP assertion consumes its body through readHttp with an AbortSignal deadline; stalled-body regression and all seven Node tests pass.

## Evidence and scope

Two independent read-only reviewers inspected plan drift and safety/patterns. The drift reviewer independently recomputed the fingerprint matching all safe local reports. No product auth/document/log route, frontend rendering/dependency upgrade, production deployment or destructive developer-volume operation was added. F01 acceptance metadata in concurrent user commit `d76a9d4` is separately identified, unchanged and not an F02 implementation artifact.

Reused inspectable final local evidence: full Docker `all` packaging/readiness/durability/upgrade; SDK altered-byte rejection and transport-timeout denial; six Go tests; five server tests; 70 F01 + five environment tests; both builds/typechecks; default-stack readiness and repeat provisioning. Commands, pins, durations and limitations are in `verification.md`. The four findings require affected tests/reruns before a successful re-review; prior green results do not waive them.

Remote main matches the recorded base over SSH. GitHub API token is invalid; PR, required remote checks and remote reviewer guide remain unavailable. This blocks publication/readiness, not safe local fixes. Manual 5.1–5.3 remain pending; agent review is not human code approval or product acceptance.

## Review units and human handoff inputs

Read packaging/provisioning and permission boundary first (`compose.yaml`, tool main, server Docker/config), then fresh readiness/global guard and its HTTP/redaction tests, then retained checkpoint/anchor lifecycle and isolated runner/tests. The Go test tool is deliberately not a production verification backend. Lockfiles derive from npm install/Go module resolution; root npm lock and SSR/route sources are unchanged. Extra fixture/packaging helper files and license notices implement planned responsibilities, not independent scope. Full changed-path grouping and measured diff inventory will be saved in the reviewer guide after fixes.

Workflow refinement: these are implementation/evidence defects detected by required review; no causal shared-workflow gap is established. No shared skill or accepted project rule was changed.
