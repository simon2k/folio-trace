<!-- PLAN-REVIEW-REPORT -->

# Plan Review: Integrity Evidence Contract

- **Plan**: `context/changes/integrity-evidence-contract/plan.md`
- **Mode**: Deep; automatic in-scope fixes; inherited plan-only restriction
- **Date**: 2026-12-06
- **Reviewed inputs**: Current plan/brief at `fc42b93`; current and initial fingerprints below; grounded dependencies unchanged from initial revision `c9b5bafc10ade78cb06472ed9f998aecb8cd85e9`.
- **Verdict**: SOUND
- **Review passes**: 2/3
- **Stop reason**: All actionable in-scope findings resolved; implementation explicitly deferred by inherited plan-only restriction
- **Findings**: 0 critical, 2 warnings, 0 observations; 2 FIXED, 0 PENDING

## Verdicts

| Dimension | Verdict |
|---|---|
| End-State Alignment | PASS |
| Lean Execution | PASS |
| Architectural Fitness | PASS |
| Blind Spots | PASS |
| Plan Completeness | PASS |

## Grounding

Grounding: 5/5 representative existing paths verified (`roadmap.md`, `prd.md`, `package.json`, `react-router.config.ts`, `.tool-versions`), 3/3 config/symbol groups verified (package scripts, SSR flag, Node pin), brief↔plan consistent before fixes. Foundation README and new-file parent/create instructions also verified. No opt-in contract-surfaces registry or lessons file exists.

One focused read-only research agent confirmed the four highest-risk claims, blast radius and existing patterns:

- `context/foundation/roadmap.md:64–75`: F-01 is a contract/negative-scenario foundation, not complete storage/auth implementation; consumers are S-01/S-03/S-04/S-06. Lines 226–228 preserve downstream design/testing ownership and prohibit human-reading overclaims.
- `context/foundation/prd.md:79–101,110–123,133–148`: independent receipt/log verification; distinct permission, verified integrity and durable event gates; separate history/download grants; no global role-based document bypass.
- `package.json:5–27`, `react-router.config.ts:6`, `.tool-versions:1`, `app/routes.ts:3`, `app/routes/home.tsx:11–12`: frontend starter only; no verifier/access integration or test framework. Actual Node is v24.14.0; `node:test` imports successfully.
- Proposed foundation files and `scripts/` are absent. Tracked-source searches find no runtime callers of the proposed paths or `validateContract`, and no competing checker pattern. No migration or application change is necessary.

Primary references re-opened on 2026-12-06: [verified reads](https://immudb.io/docs/develop/reading/) distinguishes proof-verified operations from ordinary reads; the [technical paper](https://codenotary.s3.amazonaws.com/Research-Paper-immudb-CodeNotary_v3.0.pdf) describes inclusion and consistency proofs against database states; the [historical verifier advisory](https://github.com/codenotary/immudb/security/advisories/GHSA-672p-m5jq-mrh8) supports treating verifier correctness as a downstream testing obligation, not assuming any installed SDK is vulnerable. Neither these sources nor catalogue validation establishes complete real-world access history. Bounded completeness is proposed product acceptance policy, not an asserted built-in immudb query guarantee.

## Findings

### F1 — Bounded completeness still lacks a falsifiable minimum claim

- **Severity**: WARNING
- **Impact**: MEDIUM — bounded semantic clarification, not selection of a ledger design
- **Dimension**: End-State Alignment
- **Location**: Critical Implementation Details / Evidence claims; Phase 1, IEC-012 and IEC-017
- **Detail**: The plan requires “sufficient coverage evidence” and a “bounded interval” without defining what is covered, how interval edges are interpreted, or what complete means for empty/paginated results. IEC-017 could consequently label selected valid records complete using an operator-supplied count or timestamp window. This defeats the distinction the Desired End State promises even if every planned structural test passes. The plan already correctly excludes unrecorded real-world events; preserve that limitation rather than broadening the guarantee.
- **Fix**: Define a verifier-checkable scope predicate and ledger-ordered bound with explicit edge semantics; completeness means every committed matching record in that scope/bound exactly once, including empty/page-boundary cases. Require coverage to bind the query, boundaries and independently trusted state; assertions/counts/inclusion alone are insufficient. State that timestamp filters do not prove wall-clock completeness. Tighten IEC-012/017 while leaving the concrete proof format/algorithm to downstream plans. · Strength: Makes the existing claim falsifiable without adding a service or cryptographic implementation. · Tradeoff: More precise obligations for the future contract author. · Confidence: HIGH — selected-record proofs alone cannot establish omitted-record absence. · Blind spot: No concrete privacy-preserving coverage mechanism is selected or validated by F-01.
- **Decision**: FIXED — clarified the minimum completeness claim, interval/scope/anchor bindings, empty/pagination/redaction obligations and timestamp limits; tightened IEC-012/017 and synchronized the brief. Four-phase/eleven-row parity, eighteen stable IDs, all-pending execution state and whitespace checks passed. No concrete proof design or runtime work was added.

### F2 — Checker can accept permission or recording failures as allowed release

- **Severity**: WARNING
- **Impact**: LOW — explicit category bindings and two regression mutations
- **Dimension**: Plan Completeness
- **Location**: Phase 2 / Contract and Tests
- **Detail**: The only explicit release invariant checks verified integrity plus `accessEvent: required-before-release`. The latter states a requirement, not successful recording. IEC-009 (unauthorized) or IEC-010 (failed/unknown recording) can retain both values while incorrectly declaring `contentRelease: allow`; the enumerated mutation tests do not require rejection of this case. This leaves two of the PRD's three gates outside the checker's promised deny/allow consistency coverage.
- **Fix**: Require the checker to reject non-deny release for IEC-009 and IEC-010 regardless of verified integrity/event requirement, and add independent mutations changing each to allow with those otherwise-valid values. Clarify that expected event requirements do not assert observed recording success.
- **Decision**: FIXED — explicitly bound IEC-009/010 to deny regardless of otherwise-valid integrity/event fields and added two independent diagnostic mutation tests to the plan; synchronized the brief. Four-phase/eleven-row parity, eighteen stable IDs, all-pending execution state and whitespace checks passed. This specifies future tests; none has been implemented or executed.

## Input fingerprints

Current reviewed plan/brief at `fc42b93`:

| Input | SHA-256 |
|---|---|
| plan.md | c46b948d59170c40fa73892d1db8290e5a253a54733ba82d1bbc688dc6482ccf |
| plan-brief.md | 6ef00e12746d6ea7c33b43de5335ee487c4aa1468d23a3cc5aa94ad326137fab |

SHA-256 at initial review (dependency fingerprints remain current):

| Input | SHA-256 |
|---|---|
| plan.md | bb82c24211bfef209bf1c06561d701588c3f3bd0c5f0cb7dfb66a9d2736c0f02 |
| plan-brief.md | 2bef853780310368ae74d3af98800111f7c86c813c50c6948e785681b26fccf7 |
| context/foundation/prd.md | 96bd305193a65177467ee795375e8fbaf42bbf107f721f5620bec310b0c2f0ac |
| context/foundation/roadmap.md | 1e751d59303a967a4ba9a09e54f6055c5c6a6eb79a81ea4342e49b9496c9c3b5 |
| context/foundation/README.md | 68c7ba40cc895422552a414912b1b34e1ed37bf0832f4ae8e4f667c1915662ef |
| package.json | ec887a560a7129d3eb5c8a21b1c8b0d001d726d46c3b1ef577f1bdaba38c8713 |
| react-router.config.ts | 6dc2b02dd57b1b429839b88b47fbcb5ea9d23a6464099e03515e57e5d1207e50 |
| .tool-versions | c45b4ea5047f04efb0dfa145bd43503f3e0b157c7241a0cf860596d3d3b15323 |

## Validation and scope

Initial mechanical scan passed: exactly one final Progress section; four matching Phase headings; eleven matching success criteria/Progress rows, all pending; eighteen stable scenario IDs; no checkboxes in Phase bodies. `git diff --check` passed. No implementation tests, application build/typecheck, contract/checker creation, publication or Jira actions were performed. A temporary review-helper invocation used unavailable `python`, then passed with available `python3`; this environment command mismatch did not alter artifacts or establish a workflow defect.

One coherent review unit remains; no speculative runtime/proof framework or product-policy expansion is required. The existing independent-custody, compromised-host copying, unseen-fork, stale-evidence and human-attribution limitations remain mandatory. No supported workflow-refinement candidate was identified; no shared skills/rules or project lessons were changed.

## Re-review outcome

Pass 1 found two warnings and saved REVISE before edits (`a335675`). F1 was fixed in `4fcfe58`; F2 was fixed in `fc42b93`. Pass 2 re-read the changed semantics and brief, checked their fit with unchanged PRD/roadmap constraints, and found no remaining actionable or blocking issue. All five dimensions now PASS. Zero findings were skipped, accepted or dismissed; zero remain pending.

Final validation: four matching phases; eleven exact success-criterion/Progress matches, all unchecked; eighteen stable scenario IDs; sole final Progress block; no execution checkboxes elsewhere. `git diff --check aa8b587...HEAD` passed. The entire base-to-head changed-file inventory contains only this change’s plan, brief, change metadata and review report; no foundation contract, catalogue, scripts or application code was created. Git remote inventory remains empty. Saving/committing required host escalation for the protected Git directory; narrow escalation succeeded without changing safeguards. These repository/environment constraints do not establish a workflow-refinement defect.

## Handoff restrictions

Stop after review and permitted planning fixes. A SOUND review will not authorize implementation. Publication has no configured remote and remains outside this run. Human acceptance and all future execution checks remain pending.
