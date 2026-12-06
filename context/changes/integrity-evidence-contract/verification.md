# Integrity evidence contract — verification package

## Identity and revision

FolioTrace F-01, branch `codex/integrity-evidence-contract`; base `aa8b587`.
Substantive reviewed implementation: `ce7eae4` (including the earlier contract/tooling commits). No PR exists; origin is https://github.com/simon2k/folio-trace.git, supplied by the user. Deployment is not verified and is not required for this documentation/tooling change. No application, ledger, identity or production configuration was changed.

## Agent-observed evidence

The full cross-phase report `reviews/impl-review.md` records APPROVED after two passes, with one scenario-precondition warning fixed. Node 24.14.0: 70 regression tests pass, JSON parses, specification checker passes and whitespace/scope checks pass. Its fingerprints identify the tested inputs. This is specification/checker validation, not live security or human approval. Application builds/browser/E2E checks are not applicable to this isolated change; real downstream access/proof integration remains unimplemented.

## Publication blocker and review order

The user supplied origin, but the GitHub API returned HTTP 401 Bad credentials. Git branch listing succeeded with no refs, so a remote PR base has not been verified. Repair authentication and confirm baseline initialization before publication; no push or PR has been attempted. Publish the evidence-backed guide with review order: contract trust/claim sections → scenarios IEC-001 through IEC-018 → checker/test mutations. Risk focus: independent custody, bounded completeness, all three release gates, historical-version versus rollback distinction. Final human verification handoff is deferred until publication is resolved; checks below are drafts, not requests to approve unfinished publication.

## Draft human checks

Prerequisites: read access to reviewed repository revision and final PR once published; no account, business document, credential, service or deployment is required. All actions are read-only; no cleanup or irreversible side effects.

### 4.1 — Trust boundary

1. Read Scope and claims, Trust boundaries and Verification outcomes in the foundation contract.
2. Compare the privileged-operator threat to auditor-owned custody and independent verification environment.
3. Expect no claim of prevention of copying, guaranteed wall-clock attribution, universal fork detection or detection of never-recorded activity. Missing trust must not silently become trusted.

### 4.2 — Representative examples

1. Inspect IEC-001 (valid), IEC-002 (altered), IEC-005 (rollback), IEC-007 (unanchored), IEC-008 (unavailable) and IEC-012/017 (omitted versus covered bounded records).
2. Also inspect IEC-009/010 denial despite otherwise valid integrity and IEC-014 historical preview with all three successful gates.
3. Expect failed/unavailable evidence never to authorize release; selected valid events never alone establish completeness. A valid historic bound must not imply latest history. Confirm the prose and expected fields agree; running the checker alone is not this review.

### 4.3 — Consumer obligations

1. Read Downstream obligations and compare S-01/S-03/S-04/S-06 to the roadmap.
2. Expect each to identify concrete runtime acceptance obligations, with historical/download inheritance and no global Auditor/Administrator access bypass.
3. Expect clear disclosure that these checks do not implement or prove runtime cryptography, permissions or durable recording.

## Evidence to collect later

For each Manual ID, record explicit human result, reviewed commit and any sanitized issue description. No result has been supplied; plan Progress remains authoritative and all three manual rows remain pending. No duplicate checklist is maintained here.

## Human acceptance — 2026-12-06

User confirmed acceptance of all three presented review groups: “I'd accept it as it is now”. Manual 4.1, 4.2 and 4.3 are accepted against the unchanged ce7eae4 contract/catalogue/checker/test inputs (verified by path-scoped Git diff). This is product/document acceptance, not a claim that the user executed runtime tests. The earlier pending-human text is superseded by this entry. Publication/PR reconciliation remains outstanding; no implied waiver or PR approval. Acceptance metadata is isolated in a dedicated F-01 commit, excluding F-02 files.
