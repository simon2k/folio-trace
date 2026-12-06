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
| implementation | Development | complete | Phases 1–3 local automated criteria verified; full cross-phase review is next |
| implementation_review | Implementation review | blocked | Pass2/3 APPROVED local review, four findings fixed; required remote CI still unavailable |
| publication | Push and PR | blocked | User approved export; branch push verified at d9a9baa. PR/guide and required CI remain pending due to invalid GitHub API authentication |
| jira_complete | Jira summary and eligible status | skipped | No ticket supplied |
| manual | Human verification | pending | Follow review/publication; no automatic confirmation |
| finalization | Final metadata and push | pending | All required evidence and final push remain pending |

Implementation preflight refresh: elevated read-only Docker access succeeds (daemon 29.9.3). The earlier daemon denial was sandbox-specific, not an unavailable engine. Exact immudb 1.12.2/1.12.1, Node 24.14.0 Alpine and Go 1.25.0 Alpine manifests resolve on the registry; no runtime behavior has yet been verified. GitHub authentication limitation remains unresolved.

Step 1.1 evidence: Node 24.14.0/npm 11.9.0; root and server clean locked installs succeeded, frontend typecheck/build and server typecheck/build passed. Two named server configuration tests and one environment-generation test pass with elevated process isolation. Their initial missing-module failures established RED; no live ledger behavior is claimed. Root package manifest/lock remain unchanged.

Phases 1–2 evidence: pinned Compose images build/start; frontend responds, real readiness is 200, repeat provisioning succeeds. Five server HTTP/config/redaction tests, five Node configuration/orchestration tests and two compiled Go policy tests pass. Isolated readiness rehearsal passes (final formatted inputs: 24.8 seconds). Initial fixture-override miswiring was reproduced with a failing parity test, fixed, and rerun successfully; no shared workflow gap established. Runtime evidence and limits are in verification.md. Full durability/upgrade checks, implementation review and publication remain pending.

Phase 3: final all-mode passed packaging, readiness (45.3s), durability (27.0s; tx3→4→5→6), upgrade (14.8s; tx3→4), proof-byte rejection and transport-timeout denial. Final input fingerprint bda96bbab91de69a3a9bdadfa23685d7cc801990273f18dd7fd4e784c5b7d851. Cross-phase local regression passes; six Go tests, five server tests, 75 combined environment/F-01 tests. CI definition/runbooks added; CI execution and full implementation review are not inferred from these local checks.

Full implementation review pass2/3 APPROVED locally at b5278f4: fixes e5b6b1a (guarded failure coverage), edd0594 (latest-attempt evidence and HTTP deadlines), b5278f4 (SDK-proven retained anchor continuity). Final all-mode input fingerprint 2c3589c900ce46acc9d3d0f144f989d2b56117d9ac5ac56282602c5a97c76107; all scenarios pass including advanced-anchor corruption rejection. Required remote CI remains unobserved; 4.2/4.3 are not complete. Manual5.1–5.3 remain pending with draft instructions only.

Publication attempt: host auto-review rejected the non-force feature-branch push
before execution because ownership/trust of `github.com/simon2k/folio-trace` and
specific private-source export approval were not established. No workaround or
retry was attempted. The parent requested an explicit structured user decision;
no approval is inferred. This is separate from invalid GitHub API authentication.
All commits remain local; remote branch/PR/checks and reviewer-guide publication
remain pending. Stage4.2/4.3 cannot be marked complete. Resume at publication only
after explicit host/user authorization and valid provider access, reconcile remote
head/base/PR first, then inspect required CI on the exact new remote head.

Publication resume (2026-12-06): user explicitly selected “Approve branch push” for
`github.com/simon2k/folio-trace`. Non-force push succeeded; `git ls-remote` verified
feature-branch HEAD `d9a9baad795fcec496e6bc4d0e804023f1efff61`, with remote main still
`f4aaa9966b8d82b209ffbb0c20352d2c406391dd`. This supersedes the export-approval blocker
above, not the independent API-authentication blocker. No PR was created and no CI
result observed; the checks-only workflow triggers on PRs or main pushes, not this
feature push. Criteria 4.2/4.3 and Manual 5.1–5.3 remain pending. Only publication
metadata changed; reviewed runtime inputs are unchanged.
