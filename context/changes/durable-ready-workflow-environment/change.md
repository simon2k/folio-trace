---
change_id: durable-ready-workflow-environment
title: Make the first protected workflow safely runnable
status: implementing
created: 2026-12-06
updated: 2026-12-06
archived_at: null
---

## Notes

Original request: `/10x-plan durable-ready-workflow-environment`.

Scope source: roadmap F-02; reproducible local environment, ledger readiness, committed-history survival and failure diagnostics. No Jira ticket supplied. No production provisioning or deployment is authorized.

Base branch: `main`. Starting commit: `f4aaa9966b8d82b209ffbb0c20352d2c406391dd`.
Dedicated branch: `codex/durable-ready-workflow-environment` (host prefix).

Preflight (2026-12-06): tree and index clean at entry; target absent in active/archive folders. Node 24.14.0, npm 11.9.0, Docker Compose 5.7.0 available; Docker daemon access denied in sandbox. GitHub authentication invalid; remote inspection failed on DNS. Origin is `git@github.com:simon2k/folio-trace.git`; remote write permissions and PR base remain unverified. These limitations are not successful runtime/publication evidence. No lessons.md exists.

Dependency: F-01 contract/tooling is present and its saved full implementation review is APPROVED. During F-02 review, the user stated “I just accepted F1”; concurrent commit `d76a9d4` records explicit acceptance of all three Manual rows 4.1–4.3 against unchanged reviewed `ce7eae4` artifacts. This satisfies the substantive contract prerequisite for F-02. F-01 publication criterion 3.3 remains unfinished and is not waived; its separate acceptance commit is preserved without amendment or inclusion in F-02 artifact commits.

## Workflow stages

| Stage ID | Stage | State | Evidence / next action |
|---|---|---|---|
| setup | Setup and preflight | complete | Repository, dedicated branch, identity and base verified |
| jira_start | Jira In Progress | skipped | No ticket supplied |
| plan | Plan and brief | complete | Plan/brief saved; paths, scope and Phase–Progress mapping validated |
| plan_review | Plan review | complete | SOUND pass 2/3; three findings fixed; current fingerprints and validation in reviews/plan-review.md |
| implementation | Development | in_progress | Phases 1–2 verified; next required development step 3.1 (history-survival tooling) |
| implementation_review | Implementation review | pending | Follow development and final checks |
| publication | Push and PR | blocked | Invalid GitHub authentication; remote base unverified |
| jira_complete | Jira summary and eligible status | skipped | No ticket supplied |
| manual | Human verification | pending | Follow review/publication; no automatic confirmation |
| finalization | Final metadata and push | pending | All required evidence and final push remain pending |

Implementation preflight refresh: elevated read-only Docker access succeeds (daemon 29.9.3). The earlier daemon denial was sandbox-specific, not an unavailable engine. Exact immudb 1.12.2/1.12.1, Node 24.14.0 Alpine and Go 1.25.0 Alpine manifests resolve on the registry; no runtime behavior has yet been verified. GitHub authentication limitation remains unresolved.

Step 1.1 evidence: Node 24.14.0/npm 11.9.0; root and server clean locked installs succeeded, frontend typecheck/build and server typecheck/build passed. Two named server configuration tests and one environment-generation test pass with elevated process isolation. Their initial missing-module failures established RED; no live ledger behavior is claimed. Root package manifest/lock remain unchanged.

Phases 1–2 evidence: pinned Compose images build/start; frontend responds, real readiness is 200, repeat provisioning succeeds. Five server HTTP/config/redaction tests, five Node configuration/orchestration tests and two compiled Go policy tests pass. Isolated readiness rehearsal passes (final formatted inputs: 24.8 seconds). Initial fixture-override miswiring was reproduced with a failing parity test, fixed, and rerun successfully; no shared workflow gap established. Runtime evidence and limits are in verification.md. Full durability/upgrade checks, implementation review and publication remain pending.
