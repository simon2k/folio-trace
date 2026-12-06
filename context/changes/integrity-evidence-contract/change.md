---
change_id: integrity-evidence-contract
title: Define independent integrity evidence and denial checks
status: implementing
created: 2026-12-06
updated: 2026-12-06
archived_at: null
---

## Notes

Original request: `/10x-plan integrity-evidence-contract`

Roadmap scope: F-01, minimum evidence and negative-test contract; no complete storage or identity layer.

Base branch: `main`. Starting commit: `aa8b587d31bebf8d8573cd5ec252048ab8fb639e`.
Dedicated branch: `codex/integrity-evidence-contract` (host-required prefix).

Restrictions: planning and plan review only; implementation remains explicitly deferred. Local artifact commits are part of the selected planning workflow. No Jira ticket was supplied; omit ticket footer as previously directed. No remote is configured; publication is unavailable, not completed, and not requested in this run.

User decision (2026-12-06): “Include privileged-operator tampering with independent auditor-held evidence (Recommended)”. Cover conflicting alteration/rollback of previously witnessed history using evidence outside the operator's control. Do not promise detection of every unrecorded access or prevention of copying by a compromised server. This refines FR-005/FR-013, not a new unrelated capability.

Preflight: clean tree and index at entry; target absent from active/archive folders. Existing application scripts are build and typecheck, with no test runner script. No repository AGENTS.md or lessons.md found. The Node version pin is 24.14.0. No application changes or new contract implementation are authorized by this planning run.

## Workflow stages

| Stage ID | Stage | State | Evidence / next action |
|---|---|---|---|
| setup | Setup and preflight | complete | Identity, dedicated branch and base verified |
| jira_start | Jira In Progress | skipped | No ticket supplied |
| plan | Plan and brief | complete | Plan/brief saved; structural and coverage checks passed |
| plan_review | Plan review | complete | Current report SOUND, pass 2/3; both findings fixed; plan/brief fingerprints and structural validation recorded |
| implementation | Development | complete | Phases 1–2 verified; 68 Node tests pass; review next |
| implementation_review | Implementation review | complete | Full phases 1–2 review APPROVED; IEC-014 clarified; 70 tests and final checker/JSON/whitespace checks pass |
| publication | Push and PR | blocked | origin configured; GitHub API returns 401 Bad credentials; remote branch listing empty |
| jira_complete | Jira summary and eligible status | skipped | No ticket supplied |
| manual | Human verification | complete | User accepted all three presented checks on 2026-12-06; unchanged reviewed artifacts |
| finalization | Final metadata and push | pending | Future authorized implementation lifecycle |

Implementation authorization: user explicitly selected “Implement integrity-evidence-contract (Recommended)” on 2026-12-06, superseding the earlier planning-only restriction for F-01 only. No remote is configured; publication remains pending.

Development evidence: JSON parse and specification checker pass; 68/68 tests pass with Node 24.14.0 using approved escalation for subprocess isolation. Sandboxed isolated worker exited without diagnostics; non-isolated diagnosis exposed inherited NODE_TEST_CONTEXT in child CLIs, now stripped in test child environments. No runtime security is proven. Whitespace checks and scoped diff inventory passed.

Review evidence (pass 1): full cross-phase development review saved in reviews/impl-review.md; one bounded IEC-014 precondition clarification queued for automatic correction. Initial 68 tests, checker, JSON and whitespace checks passed; no runtime security claim.

Final review evidence (pass 2): APPROVED, F1 fixed with explicit historical-preview authorization and successful durable pre-release recording; two focused gate mutations added, 70/70 tests passed on final fingerprinted inputs. Progress 3.1–3.2 complete; 3.3 and 4.1–4.3 remain pending. No runtime application security or human approval inferred.

Publication attempt (2026-12-06): user supplied https://github.com/simon2k/folio-trace.git; configured as origin after confirming no existing remote. `gh repo view simon2k/folio-trace` failed with HTTP 401 Bad credentials from the configured GITHUB_TOKEN. `git ls-remote --symref origin HEAD refs/heads/main refs/heads/codex/integrity-evidence-contract` succeeded with no refs; no remote base/default branch could be verified. No push or PR creation attempted. Need working GitHub authentication and confirmation of how to establish the main baseline if the repository is empty. Do not silently push a default branch.

Human acceptance (2026-12-06): after presentation of Manual 4.1 trust boundaries, 4.2 representative scenario outcomes and 4.3 downstream obligations, user stated “I'd accept it as it is now”. Recorded acceptance of 4.1–4.3 against the unchanged contract/catalogue/checker/tests from ce7eae4; this is document acceptance, not independent runtime security testing. Publication criterion 3.3 remains unreconciled: the user pushed the implementation directly to main (previously observed origin/main c0d1529), without a PR. No PR requirement is waived by this acceptance. The user requested a separate F-01 acceptance commit, excluding all F-02 work.
