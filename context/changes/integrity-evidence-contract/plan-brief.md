# Integrity Evidence Contract — Plan Brief

Full plan: `context/changes/integrity-evidence-contract/plan.md`.

## What & Why

FolioTrace must let auditors independently check document and log evidence and must deny content when permission, verification or required audit recording fails. F-01 defines exactly what those claims mean before anyone implements them. This run is planning and review only.

## Starting Point

Only the frontend starter exists; no ledger, proof verifier or document-access enforcement is implemented. The project already has Node 24.14.0. There is no test script and no Git remote; this plan adds no runtime integration and does not invent a publication destination.

## Desired End State

One living evidence contract and 18 stable acceptance scenarios explain valid, tampered, unavailable and incomplete evidence. A small dependency-free checker and its tests keep the specification structurally consistent. Passing those tests means the specification is consistent—not that the application is secure or implemented.

## Key Decisions

| Decision | Choice | Why | Source |
|---|---|---|---|
| Threat model | Include privileged app/ledger operators, with independent auditor-held references and trusted verification environment | Evidence controlled entirely by the adversary cannot independently establish prior history | User confirmation, 2026-12-06 |
| Claim limits | Witnessed-history integrity differs from report completeness, freshness and actual human access | Valid individual records do not establish absence of omissions or accurate real-world assertions | PRD FR-005/013; official proof model; Plan |
| Failure policy | Permission, version-bound integrity and durable pre-release access recording all required | No fallback may silently release content | PRD Business Logic, NFR-03/04/05 |
| Scope | Contract/scenarios/checker only | F-01 enables downstream slices; it must not prebuild whole layers | Roadmap F-01 |
| Verification | Built-in Node tests plus structural coverage checks and human review | No new framework needed; do not simulate proof of production security | Existing toolchain; Plan |

## Scope

In scope: trust lifecycle, evidence vocabulary, bounded completeness, deny behavior, historical-versus-current distinctions, attribution/delivery limitations, 18 acceptance cases and specification checks.

Out of scope: live verification/export, auth, ledger schema, witness service, UI, deployment, runtime/SPA changes, legal certification and real-document fixtures. Implementation remains deferred by the user's planning-only restriction.

## Approach and Phases

1. Write the foundation contract and scenario catalogue, with clear claim boundaries and downstream obligations.
2. Add the structural/coverage validator and mutation tests, including unauthorized and failed-recording cases that must deny even with valid integrity and a stated event requirement; no cryptographic verifier or new dependencies.
3. Run implementation review and final checks when implementation is authorized; publish only after an authorized remote exists. Do not merge.
4. Obtain explicit human confirmation of trust boundaries and representative scenario outcomes.

Review order: contract semantics → scenarios → validator/tests. Every future execution criterion remains pending in the plan's sole Progress section. Local planning artifacts are committed now under the planning workflow; future execution is not thereby approved.

## Risks and Assumptions

- A privileged host may copy content or omit activity entirely; independent evidence does not make these actions impossible or universally detectable.
- Lost references, unseen forks and stale observations cannot be silently upgraded to verified complete/current history.
- Bounded completeness means every committed matching record exactly once for a checkable authorized scope and explicit ledger interval anchored to trusted state, including empty results and pagination. Counts/inclusion proofs alone do not suffice; recorded timestamps do not prove wall-clock completeness.
- A historical version is not a ledger rollback; the verification result must identify its trusted bound.
- The access event records a committed authorized release attempt, not guaranteed delivery or human reading.
- Checkpoint custody, verifier isolation and coverage evidence must be satisfied by downstream implementations; this change specifies obligations without selecting a service.
- Publication has an external prerequisite: an authorized remote, not yet configured. No Jira issue is linked.

## Success Criteria

- Every scoped FR/NFR has explicit valid and adverse acceptance obligations with honest limits.
- Scenario/checker tests reject structural omissions and inconsistent access expectations without pretending to test runtime security.
- The human confirms the contract; downstream implementers can distinguish required evidence from unavailable guarantees.
