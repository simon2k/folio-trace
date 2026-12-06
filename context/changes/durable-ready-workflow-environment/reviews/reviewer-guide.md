<!-- 10x-review-guide:start -->

## Reviewer guide — local draft, publication blocked

Before: frontend scaffold and specification checks only. After: a separate local Nest
readiness foundation, restricted persistent immudb, and reproducible synthetic history
survival checks. Frontend dependencies/routes/SSR remain unchanged. No document,
authorization, access-log, production custody or deployment feature is claimed.

### Suggested reading order

| Review unit | Implementation and asserting evidence | Decision/risk |
|---|---|---|
| Packaging and provision | `compose.yaml`, `server/Dockerfile`, `server/src/config.ts`, `tools/ledger-fixture/main.go`; environment/policy/packaging tests | Required provisioning, least-privilege API credentials, no secret/host dependency leakage |
| Admission | `server/src/ledger/ledger-probe.ts`, `server/src/readiness/readiness.guard.ts`, health/diagnostics; server HTTP tests | Fresh bounded authenticated database probe, zero handler calls on failure; readiness is not integrity/auth |
| Retained history | `tools/ledger-fixture/fixture.go`, `compose.verify.yaml`, runner and fixture tests | Separate retained current/anchor trust, SDK continuity/inclusion, cold restore, explicit enrollment only |

### Evidence and limitations

Reviewed substantive head `b5278f4` against main `f4aaa996`.
[Implementation review](impl-review.md): APPROVED pass2/3, four warnings fixed—not
human approval. [Verification package](../verification.md) records fingerprint,
image pins and reproduction: Dockerall passed (readiness45.668s, durability27.194s,
upgrade14.775s); server5, environment7, Go6 and F01 70 tests plus both builds/typechecks
pass or are explicitly reused on unchanged inputs. Corrupt anchor/proof, lost trust,
wrong database, stalled response and failed provisioning negatives are covered.

The user explicitly approved export to `github.com/simon2k/folio-trace`; the branch
push succeeded and remote HEAD was verified at `d9a9baa`. GitHub API authentication
remains invalid, blocking PR creation.
No PR URL, remote CI result or published guide
is verified; this file is the exact draft payload, not a remote handoff. No deployment
was performed. Synthetic SIGKILL/restore and the pinned1.12.1→1.12.2 upgrade do not
certify hardware power loss, future upgrades or indefinite production custody.

### Manual verification

Manual5.1–5.3 remain unchecked. Draft numbered prerequisites/actions/expected results
and cleanup are in [verification.md](../verification.md): unchanged starter plus
cold readiness, denied execution/redacted diagnostics/recovery, then durability and
upgrade evidence/restore limits. Automated E2E commands are
`node scripts/verify-workflow-environment.mjs readiness`, `durability`, `upgrade`
(or `all`); all were run locally, not observed in CI. Use only disposable data.
Ordinary `docker compose down` preserves data; never append `--volumes` to developer
shutdown. Failed rehearsals retain their uniquely named fixtures for diagnosis.

### First handoff and full diff coverage

No prior F02 PR handoff. F01 acceptance metadata (three paths below) belongs to the
user's concurrent `d76a9d4`; it is preserved, not re-approved or amended by F02.
This is one cohesive environment review unit; the fixture depends on runtime
configuration and cannot establish the intended outcome alone. Lockfiles are
necessary generated dependency inputs, not an exemption from security review.

Measured review snapshot `f4aaa996` → `e16319a`; disjoint categories. Counts include the entire reviewed diff, not only production logic. Later blocker/SHA-only metadata updates change no runtime inputs or path groups.

| Group | Files | Added | Removed |
|---|---:|---:|---:|
| Documentation/metadata | 13 | 887 | 9 |
| Generated/vendor | 3 | 2136 | 0 |
| Runtime/configuration | 22 | 642 | 11 |
| Tests/verification | 12 | 1089 | 0 |

**Documentation/metadata**
- `AGENTS.md`
- `README.md`
- `context/changes/durable-ready-workflow-environment/change.md`
- `context/changes/durable-ready-workflow-environment/plan-brief.md`
- `context/changes/durable-ready-workflow-environment/plan.md`
- `context/changes/durable-ready-workflow-environment/reviews/impl-review.md`
- `context/changes/durable-ready-workflow-environment/reviews/plan-review.md`
- `context/changes/durable-ready-workflow-environment/verification.md`
- `context/changes/integrity-evidence-contract/change.md`
- `context/changes/integrity-evidence-contract/plan.md`
- `context/changes/integrity-evidence-contract/verification.md`
- `tools/ledger-fixture/NOTICE.md`
- `context/changes/durable-ready-workflow-environment/reviews/reviewer-guide.md`

**Generated/vendor**
- `server/package-lock.json`
- `tools/ledger-fixture/IMMUDb-LICENSE`
- `tools/ledger-fixture/go.sum`

**Runtime/configuration**
- `.dockerignore`
- `.env.example`
- `.gitignore`
- `Dockerfile`
- `compose.yaml`
- `scripts/init-workflow-environment.mjs`
- `server/.dockerignore`
- `server/Dockerfile`
- `server/package.json`
- `server/src/app.module.ts`
- `server/src/config.ts`
- `server/src/diagnostics/request-diagnostics.ts`
- `server/src/health/health.controller.ts`
- `server/src/ledger/ledger-probe.ts`
- `server/src/main.ts`
- `server/src/readiness/readiness.guard.ts`
- `server/tsconfig.json`
- `tools/ledger-fixture/Dockerfile`
- `tools/ledger-fixture/go.mod`
- `tools/ledger-fixture/main.go`
- `tools/ledger-fixture/verify-entrypoint.sh`
- `tsconfig.json`

**Tests/verification**
- `.github/workflows/verify.yml`
- `compose.verify.yaml`
- `scripts/verify-workflow-environment.mjs`
- `scripts/verify-workflow-packaging.mjs`
- `scripts/workflow-environment.test.mjs`
- `server/test/config.test.ts`
- `server/test/diagnostics.test.ts`
- `server/test/fixture-server.ts`
- `server/test/readiness.test.ts`
- `tools/ledger-fixture/fixture.go`
- `tools/ledger-fixture/fixture_test.go`
- `tools/ledger-fixture/main_test.go`

Generated inputs: server npm lock via `npm install` then verified `npm ci`; Go module sums via pinned Go module resolution/download; BUSL notice copied from pinned upstream with line-ending/trailing-space normalization only. Runtime/config includes the shared provisioner; tests/verification includes synthetic-only fixture logic, lifecycle automation and checks-only CI. No unexpected/unclassified path is hidden.

<!-- 10x-review-guide:end -->
