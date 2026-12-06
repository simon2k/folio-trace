<!-- IMPL-REVIEW-REPORT -->

# Implementation Review: Durable, ready workflow environment

- **Plan**: `context/changes/durable-ready-workflow-environment/plan.md`
- **Scope**: Full development phases 1–3; review/publication/manual gates inspected, not recursively executed.
- **Date**: 2026-12-06
- **Base/head**: `f4aaa9966b8d82b209ffbb0c20352d2c406391dd` → `b5278f4` (substantive reviewed head; subsequent report/Progress/guide edits are metadata only)
- **Input fingerprint**: `2c3589c900ce46acc9d3d0f144f989d2b56117d9ac5ac56282602c5a97c76107`
- **Review passes**: 2/3 cumulative
- **Stop reason**: None; all actionable findings resolved. Publication remains externally blocked.
- **Verdict**: APPROVED — local implementation review, not publication readiness or human approval
- **Findings**: 0 unresolved; four initial warnings fixed

## Verdicts

| Dimension | Verdict |
|---|---|
| Plan Adherence | PASS |
| Scope Discipline | PASS |
| Safety & Quality | PASS |
| Architecture | PASS |
| Pattern Consistency | PASS |
| Success Criteria | PASS |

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

Reused inspectable final local evidence: full Docker `all` packaging/readiness/durability/upgrade; SDK altered-byte rejection and transport-timeout denial; six Go tests; five server tests; 70 F01 + five environment tests; both builds/typechecks; default-stack readiness and repeat provisioning. Commands, pins, durations and limitations are in `verification.md`. Pass2 re-reviewed all fixes and affected dependencies using both independent reviewers. All four findings are resolved. Final refreshed Node tests: seven; final server tests: five. Full Docker all passed on the current fingerprint: readiness45.668s, durability27.194s (tx3→4→5→6), upgrade14.775s (tx3→4), including advanced corrupted-anchor rejection. Frontend build/typecheck and 70 F01 tests/checker are reused from the final development gate because their sources, locks, configuration and inputs are unchanged; server build/typecheck/tests were rerun after F1. Go6 and complete Docker all were rerun after F2–F4. Remote CI is not substituted with local evidence.

Remote main matches the recorded base over SSH. GitHub API token is invalid; PR, required remote checks and remote reviewer guide remain unavailable. This blocks publication/readiness, not safe local fixes. Manual 5.1–5.3 remain pending; agent review is not human code approval or product acceptance.

## Review units and human handoff inputs

Read packaging/provisioning and permission boundary first (`compose.yaml`, tool main, server Docker/config), then fresh readiness/global guard and its HTTP/redaction tests, then retained checkpoint/anchor lifecycle and isolated runner/tests. The Go test tool is deliberately not a production verification backend. Lockfiles derive from npm install/Go module resolution; root npm lock and SSR/route sources are unchanged. Extra fixture/packaging helper files and license notices implement planned responsibilities, not independent scope. Full changed-path grouping and measured diff inventory will be saved in the reviewer guide after fixes.

Workflow refinement: these are implementation/evidence defects detected by required review; no causal shared-workflow gap is established. No shared skill or accepted project rule was changed.


## Final reviewer handoff

The locally saved `reviews/reviewer-guide.md` covers the full base-to-head diff and
all changed paths. Read its packaging/provisioning → readiness/guard → retained
history order and linked `verification.md` runbook. No unexpected scope remains;
F01 acceptance-only metadata is explicitly attributed to the concurrent user commit.
Publication/CI criteria4.2–4.3 remain open, as do Manual5.1–5.3. Review is supporting
agent analysis only; no files marked reviewed or human threads/approvals altered.


## Publication blocker after review

The host rejected the proposed non-force feature-branch push before execution as
private-source export to an ownership/trust-unverified external destination.
Explicit approval for `github.com/simon2k/folio-trace` is requested but not received;
no retry or alternate transport was used. GitHub API authentication independently
remains invalid. No push, PR/guide publication or CI result is claimed. This does
not change the local implementation verdict; it leaves publication gates open.
The host restriction is not evidence of a shared workflow defect.

## Publication resume — explicit export approval

On 2026-12-06 the user selected “Approve branch push” for the exact destination.
The non-force push succeeded and remote feature HEAD was independently verified as
`d9a9baad795fcec496e6bc4d0e804023f1efff61`; main remains the recorded base. The earlier
host approval blocker is resolved. PR/guide publication and remote CI remain pending
with API authentication unresolved; local review inputs are unchanged.
