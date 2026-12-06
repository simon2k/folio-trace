<!-- PLAN-REVIEW-REPORT -->

# Plan Review: Durable, ready workflow environment

- **Plan**: `context/changes/durable-ready-workflow-environment/plan.md`
- **Mode**: Deep, automatic fixes
- **Date**: 2026-12-06
- **Reviewed inputs**: planning commit `5f3580d`; plan SHA-256 `338e89a380fddc21a558cb88a9aacc35173300b2fdc412a71c839c8c33789076`; brief SHA-256 `bdb26d5fd5de60f8a305beae339acc5537e64e1614f6517fd2681a9611a70b1f`
- **Verdict**: REVISE
- **Review passes**: 1/3
- **Stop reason**: None — apply the three scope-preserving fixes below, then re-review. The user has now accepted F-01; reconcile that new evidence in the plan/brief before implementation handoff.
- **Findings**: 0 critical, 3 warnings, 0 observations

## Verdicts

| Dimension | Verdict |
|---|---|
| End-State Alignment | WARNING |
| Lean Execution | PASS |
| Architectural Fitness | PASS |
| Blind Spots | WARNING |
| Plan Completeness | FAIL |

## Grounding

Grounding: 5/5 representative existing paths verified (`package.json`, `tsconfig.json`, `Dockerfile`, `react-router.config.ts`, `app/routes.ts`); 3/3 active configuration symbols verified (`ssr: true`, recursive TypeScript `include`, root build/start/typecheck scripts); brief–plan scope and phase alignment pass. Additional high-risk dependencies checked: `.dockerignore`, `.tool-versions`, PRD, roadmap, tech-stack, integrity-evidence contract, and F-01 metadata/plan/full implementation review at repository baseline `f4aaa9966b8d82b209ffbb0c20352d2c406391dd`. Product/configuration inputs are unchanged by this planning branch. Concurrent commit `d76a9d4` updates only F-01 acceptance metadata and Manual rows; its unchanged substantive contract remains the reviewed dependency. Preserve that commit and do not include its paths in F-02 commits. The new server, Compose and fixture paths are explicitly proposed additions, not claimed-existing source.

Mechanical validation: `python3 /tmp/validate-f02-plan.py` from repository root passed: exactly five matching phases and 15 identical pending criteria, no body checkboxes, one bottom Progress block, seven existing source paths, brief under 1,000 words. `git diff --check` passes. These are documentation checks, not runtime verification. No application tests, builds, Docker workloads or remote publication were executed by this review. Read-only upstream inspection confirms UseDatabase permits PermissionR (`pkg/server/server.go:1667–1674`), CurrentState checks the database context (`pkg/server/db_operations.go:47–58`) and its permission table allows read-only (`pkg/auth/permissions.go:114`). The SDK state service auto-enrolls when its cache is absent (`pkg/client/state/state_service.go:105–122`), so the explicit manifest/checkpoint precheck must remain ahead of SDK verification; the existing plan correctly requires this.

One independent deep-grounding agent checked source/config claims, caller blast radius and pattern reuse. Its findings corroborated F1–F3. Existing frontend imports use the root TS alias and starter route types; no backend/ledger implementation exists to reuse. Root TS exclusion and unchanged SSR behavior are necessary. The official v1.12.2 schema retained at review has SHA-256 `66d3a290d05cab73a36997656f6b75f8280f54cc231c81e3cd01cfb87589d4aa`: Login, UseDatabase and CurrentState are real gateway interfaces. The deprecated availability adapter is isolated and must still pass pinned runtime tests; this review does not certify operational compatibility or proof correctness.

## Findings

### F1 — Required provisioning is disabled by the advertised default startup

- **Severity**: WARNING
- **Impact**: LOW — deterministic wiring correction
- **Dimension**: End-State Alignment
- **Location**: Phase 1, original plan lines 55, 59 and 66
- **Detail**: The plan places the one-shot provisioner behind the tools profile, requires it to complete before API startup, but the acceptance command is plain `docker compose up --build -d`. A profiled service is not enabled by that command. The first run therefore lacks a usable provisioning prerequisite rather than delivering the promised reproducible environment. [Docker profile rules](https://docs.docker.com/compose/how-tos/profiles/) distinguish unprofiled core services from optional tools.
- **Fix**: Make required provisioning an unprofiled one-shot service; have the API depend on its successful completion, and reserve the tools profile for optional verification commands. Explicitly test default startup ordering and failed provisioning without starting the API.
- **Decision**: FIXED — the required provisioner is now unprofiled with a successful-completion dependency; ordinary-start/failure ordering assertions are explicit. Phase/Progress and brief alignment revalidated.

### F2 — The root Docker ignore file cannot protect the separate server context

- **Severity**: WARNING
- **Impact**: LOW — narrowly scoped context hygiene
- **Dimension**: Blind Spots
- **Location**: Phase 1, original plan lines 53 and 57
- **Detail**: The server build context is `server/`, but the plan names only the repository-root `.dockerignore` as excluding local dependencies, output and secrets. Docker reads ignores at each build-context root; root rules do not apply to a nested context. This leaves local server environment files and host dependency/output trees available to the builder and can invalidate clean/reproducible builds. [Docker build-context rules](https://docs.docker.com/build/concepts/context/#filename-and-location) establish this boundary.
- **Fix**: Add `server/.dockerignore` to the concrete paths and specify exclusions relative to that context. Retain needed source/test inputs for build/test stages while ensuring tests and secrets are absent from the runtime stage; add a dirty-context packaging regression to the existing test plan.
- **Decision**: FIXED — `server/.dockerignore` and context-relative exclusions are explicit; source/test build inputs remain available while runtime packaging excludes fixtures. A harmless dirty-context regression is required; structural and brief checks pass.

### F3 — Verification commands lack explicit test-image entrypoints

- **Severity**: WARNING
- **Impact**: MEDIUM — test/runtime separation must be executable
- **Dimension**: Plan Completeness
- **Location**: Phases 1–3, original plan lines 57, 59, 65, 72, 78, 82 and 94
- **Detail**: The plan requires `ledger-tools test` without defining how Go test code runs in that image, and promises real HTTP guard checks in the isolated Compose environment while forbidding the sentinel in the runtime image. The test-only module is described, but no fixture-server entrypoint/build target or service wiring is named. `compose.verify.yaml` is first introduced in Phase 3 even though Phase 2 needs the isolated live fixture. An implementer must invent a missing execution boundary or accidentally ship the fixture in the runtime.
- **Fix**: Name a tools test target/entrypoint that executes compiled Go tests and a separate server verification target plus fixture entrypoint. Introduce the verification Compose override in Phase 2, using the same production guard/probe implementation but a test-only sentinel on a disposable loopback port. Ordinary runtime must prove that sentinel is absent.
  - **Strength**: Makes existing criteria runnable without weakening guard/proof tests or exposing a test route in the application.
  - **Tradeoff**: Adds explicit test-build targets and one fixture entrypoint, not another application service in normal startup.
  - **Confidence**: HIGH — the gap is internal to the stated package/image contracts.
  - **Blind spot**: Actual image builds and integration behavior remain implementation-stage checks.
- **Decision**: FIXED — tools dispatch compiled Go tests in a verification target; the server has an explicit test entrypoint/verification target and Phase 2 Compose override. Production-route absence and invocation-count checks are specified; structural and brief alignment checks pass.

## Execution prerequisites and limits

During review the user stated “I just accepted F1”. The parent verified concurrent commit `d76a9d4`; this reviewer also inspected its diff and the current F-01 metadata/plan. All three Manual rows 4.1–4.3 are explicitly accepted against unchanged reviewed `ce7eae4` artifacts. This resolves substantive F-01 contract acceptance for F-02; reconcile the stale dependency paragraphs in the plan/brief before handoff. F-01 publication criterion 3.3 remains unfinished and is not waived, but it is a separate publication limitation rather than an unaccepted product contract. Do not edit or rewrite the concurrent F-01 commit.

Docker daemon access and GitHub authentication were blocked in the shared preflight. Those limitations do not prevent document fixes; they prevent claims of live verification or publication. All 15 F-02 criteria, including all human criteria, remain pending. No Jira operations or deployment are in scope.

## Workflow refinement

The three findings are plan-specific wiring/completeness defects detected by the prescribed review, not evidence that a workflow control failed. No recurring or high-impact shared-skill gap is established, and no workflow-improvement candidate or shared-skill edit is created.
