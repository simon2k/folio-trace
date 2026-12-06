---
project: FolioTrace
version: 1
status: draft
created: '2026-12-05'
updated: '2026-12-05'
prd_version: 1
main_goal: quality
top_blocker: none
---

# Roadmap: FolioTrace

> Derived from the PRD (v1), the selected stack, and the auto-researched, user-confirmed codebase baseline.
> Items are in dependency order, not a calendar. No implementation is authorized by this document.

## Vision recap

Business documents can be modified without others knowing. Internal auditors and compliance officers need to track documents, check their integrity, and review access history so unnoticed changes do not undermine an audit.

## North star

Here, **north star** means the earliest end-to-end user capability that demonstrates the product’s central promise, not completion of the whole first release.

**S-06: An authorized auditor independently verifies one shared version and its recorded access events.** This directly tests document and log trust rather than treating a successful upload or verification badge as sufficient proof; its prerequisites are delivered first and optional sequencing ties favor it.

All 14 functional requirements remain mandatory, including the owner report. Intermediate milestones are not permission to release an incomplete first release or to weaken any content-access gate. The full primary success criterion also requires revisions and historical review in S-07 and S-08, with downloads and discovery completed by the remaining slices.

Sequencing prioritizes quality. Invest deeply in authorization and evidence correctness and in safe, accessible document reading; keep operations simple while explicitly testing retention and readiness. The user reports no known constraints. No deadline or delivery estimate is inferred.

## At a glance

| ID | Change ID | Outcome (user can …) | Prerequisites | PRD refs | Status |
|---|---|---|---|---|---|
| F-01 | integrity-evidence-contract | (foundation) Establish the minimum agreed evidence and negative-test contract for independently checking a document receipt and its access history, including permission denial, changed evidence, unavailable verification and failed audit recording; no full storage or identity layer is built. | — | FR-005, FR-010, FR-012, FR-013, NFR-03, NFR-04, NFR-05 | ready |
| F-02 | durable-ready-workflow-environment | (foundation) Establish a reproducible environment and minimum verification hooks that let the first protected workflow exercise readiness, committed-history survival and failure diagnostics; preserve the working frontend starter and leave product integrations to their consuming slices. | F-01 | NFR-02, NFR-06, NFR-07, NFR-08 | proposed |
| S-01 | approved-user-sign-in | Approved or invited users can sign in through either agreed method and enter a protected application; unapproved identities are denied. Establish the initial authorized administrator without granting implicit document access. | F-01, F-02 | FR-001, NFR-03, NFR-09, NFR-10 | proposed |
| S-02 | audited-membership-management | Administrators can manage admission and multiple user roles and inspect the immutable who/what/when history of those changes; non-administrators cannot inspect that history, and administration does not grant document access. | S-01 | FR-002, NFR-03, NFR-09, NFR-10 | proposed |
| S-03 | confirmed-private-document-upload | Uploaders can select or drag in any supported file type up to 100 MB, pass validation, explicitly confirm permanent ingestion and receive a transaction identifier with cryptographic proof; the document remains private and retained with its original uploader identity. | S-02, F-01, F-02 | FR-004, FR-005, US-01, NFR-01, NFR-02, NFR-03, NFR-06, NFR-07, NFR-09, NFR-10 | proposed |
| S-04 | verified-audited-document-preview | An authorized reader can open a committed private version in the browser in any of the four supported formats, see its verification result, and receive content only after permission, integrity verification and immutable access recording succeed. The access record identifies the actor, version, action and time. | S-03, F-01, F-02 | FR-008, FR-010, FR-012, US-01, NFR-01, NFR-03, NFR-04, NFR-05, NFR-08, NFR-09, NFR-10 | proposed |
| S-05 | owner-controlled-document-sharing | Owners can share a document with approved users, choosing read-only or revision-upload access and separately granting download and historical access; recipients can open the shared current version but cannot share onward or exercise ungranted actions. Later slices exercise revision, historical and download grants end-to-end. | S-04 | FR-003, FR-006, FR-009, FR-011, US-01, NFR-03, NFR-09, NFR-10 | proposed |
| S-06 | independent-shared-document-audit | An authorized auditor can inspect one shared version’s uploader and access records and independently verify both its receipt and its access-log evidence without trusting the application badge; altered, insufficient or unverifiable evidence is not reported as verified. | S-05, F-01 | FR-005, FR-012, FR-013, US-01, NFR-03, NFR-04, NFR-05, NFR-09, NFR-10 | proposed |
| S-07 | permissioned-document-revision | Users with revision-upload permission can explicitly confirm a validated new version under the same logical document identity, receive its receipt and retain prior content and upload attribution unchanged; read-only recipients cannot revise. | S-05 | FR-004, FR-005, FR-006, US-01, NFR-01, NFR-02, NFR-03, NFR-06, NFR-09, NFR-10 | proposed |
| S-08 | permissioned-version-history | Users with historical access can inspect the complete revision timeline and open any permitted past version through the same gates; authorized auditors can inspect and independently verify version-specific upload and access evidence across the history. | S-06, S-07 | FR-011, FR-008, FR-010, FR-012, FR-013, US-01, NFR-02, NFR-03, NFR-04, NFR-05, NFR-08, NFR-09, NFR-10 | proposed |
| S-09 | verified-permissioned-download | Readers with a download grant can download a permitted current version, or a historical version when they also have historical access, only after successful verification and immutable event recording; absent grants and failed checks deny delivery. | S-08 | FR-009, FR-010, FR-012, US-01, NFR-01, NFR-03, NFR-04, NFR-05, NFR-09, NFR-10 | proposed |
| S-10 | permission-filtered-document-library | Users can browse a paginated library and filter by title, upload date or original uploader identity, with results restricted to accessible documents and measured against the agreed responsiveness, browser and accessibility requirements. | S-05 | FR-007, US-01, NFR-03, NFR-08, NFR-09, NFR-10 | proposed |
| S-11 | owner-document-activity-report | Owners can inspect who opened or downloaded their own documents and when, including auditors’ activity, without viewing-duration tracking or access to other owners’ logs; the report draws from the immutable, verifiable records already exercised by auditing. | S-06, S-09 | FR-014, FR-012, US-01, NFR-03, NFR-09, NFR-10 | proposed |

## Baseline

As of 2026-12-05, auto-researched and user-confirmed. Technology choices in the stack hand-off are selections, not completed capabilities. Evidence pointers below document existing files only; roadmap items do not prescribe implementation locations.

- **Frontend:** partial — starter, routing and build tooling exist; the planned single-page configuration is outstanding. Evidence: [package manifest](/home/simon/projects/immudb-docs/package.json:5), [rendering configuration](/home/simon/projects/immudb-docs/react-router.config.ts:6). Do not re-scaffold the frontend. The project runtime has since been upgraded and build/typecheck passed.
- **Backend / API:** absent — the selected application backend remains unwired per the [bootstrap scope record](/home/simon/projects/immudb-docs/context/changes/bootstrap-verification/verification.md:148). The starter’s rendering server is not the document API.
- **Data:** absent — the ledger selection is recorded, but persistence and verification are not implemented; same bootstrap scope record.
- **Auth:** absent — sign-in and permission requirements are recorded, not integrated; same bootstrap scope record.
- **Deploy / infra:** partial — a [frontend-only container definition](/home/simon/projects/immudb-docs/Dockerfile:1) exists; full-stack readiness, durable ledger operation and delivery automation remain unwired.
- **Observability:** absent — the [starter error boundary](/home/simon/projects/immudb-docs/app/root.tsx:48) displays errors but provides no application logging, reporting, tracing or metrics. This layer was independently probed read-only.

The bootstrap log is a historical snapshot: its older runtime warning does not supersede the current project runtime pin and successful build/typecheck. No user-facing document capability is complete. Both enabling items converge into one main workflow chain, so a separate Streams table would add little; independent branches are recorded under Parallel with.

## Foundations

### F-01: Agree the evidence and denial checks

- **Outcome:** (foundation) Establish the minimum agreed evidence and negative-test contract for independently checking a document receipt and its access history, including permission denial, changed evidence, unavailable verification and failed audit recording; no full storage or identity layer is built.
- **Change ID:** integrity-evidence-contract
- **PRD refs:** FR-005, FR-010, FR-012, FR-013, NFR-03, NFR-04, NFR-05
- **Unlocks:** S-01, S-03, S-04, S-06; permission-denial, changed-evidence, verification-unavailable and audit-write-failure verification paths
- **Prerequisites:** —
- **Parallel with:** —
- **Blockers:** —
- **Unknowns:** —
- **Risk:** Without explicit trust boundaries and failure cases, a successful verification badge could be mistaken for proof of more than the system can establish.
- **Status:** ready

### F-02: Make the first workflow safely runnable

- **Outcome:** (foundation) Establish a reproducible environment and minimum verification hooks that let the first protected workflow exercise readiness, committed-history survival and failure diagnostics; preserve the working frontend starter and leave product integrations to their consuming slices.
- **Change ID:** durable-ready-workflow-environment
- **PRD refs:** NFR-02, NFR-06, NFR-07, NFR-08
- **Unlocks:** S-01, S-03, S-04; restart/upgrade retention, startup denial and response-measurement verification paths
- **Prerequisites:** F-01
- **Parallel with:** —
- **Blockers:** —
- **Unknowns:** —
- **Risk:** Restart or startup behavior must be observable before real evidence is entrusted to the application; this is a narrow runnable environment, not completion of infrastructure.
- **Status:** proposed

## Slices

### S-01: Admit approved identities

- **Outcome:** Approved or invited users can sign in through either agreed method and enter a protected application; unapproved identities are denied. Establish the initial authorized administrator without granting implicit document access.
- **Change ID:** approved-user-sign-in
- **PRD refs:** FR-001, NFR-03, NFR-09, NFR-10
- **Prerequisites:** F-01, F-02
- **Parallel with:** —
- **Blockers:** —
- **Unknowns:** —
- **Risk:** Successful identity authentication must never be treated as application admission or document authorization.
- **Status:** proposed

### S-02: Manage membership with attributable changes

- **Outcome:** Administrators can manage admission and multiple user roles and inspect the immutable who/what/when history of those changes; non-administrators cannot inspect that history, and administration does not grant document access.
- **Change ID:** audited-membership-management
- **PRD refs:** FR-002, NFR-03, NFR-09, NFR-10
- **Prerequisites:** S-01
- **Parallel with:** —
- **Blockers:** —
- **Unknowns:** —
- **Risk:** An unattributed or unaudited permission change would undermine every later access decision.
- **Status:** proposed

### S-03: Commit a private document with a receipt

- **Outcome:** Uploaders can select or drag in any supported file type up to 100 MB, pass validation, explicitly confirm permanent ingestion and receive a transaction identifier with cryptographic proof; the document remains private and retained with its original uploader identity.
- **Change ID:** confirmed-private-document-upload
- **PRD refs:** FR-004, FR-005, US-01, NFR-01, NFR-02, NFR-03, NFR-06, NFR-07, NFR-09, NFR-10
- **Prerequisites:** S-02, F-01, F-02
- **Parallel with:** —
- **Blockers:** —
- **Unknowns:** —
- **Risk:** An acknowledged upload must refer to durable committed content, not merely a calculated hash or a partially stored file.
- **Status:** proposed

### S-04: Read a private version through all access gates

- **Outcome:** An authorized reader can open a committed private version in the browser in any of the four supported formats, see its verification result, and receive content only after permission, integrity verification and immutable access recording succeed. The access record identifies the actor, version, action and time.
- **Change ID:** verified-audited-document-preview
- **PRD refs:** FR-008, FR-010, FR-012, US-01, NFR-01, NFR-03, NFR-04, NFR-05, NFR-08, NFR-09, NFR-10
- **Prerequisites:** S-03, F-01, F-02
- **Parallel with:** —
- **Blockers:** —
- **Unknowns:** —
- **Risk:** A preview shortcut, cache or rendering path must not bypass the same authorization, verification and recording gates as the initial open.
- **Status:** proposed

### S-05: Share explicit document permissions

- **Outcome:** Owners can share a document with approved users, choosing read-only or revision-upload access and separately granting download and historical access; recipients can open the shared current version but cannot share onward or exercise ungranted actions. Later slices exercise revision, historical and download grants end-to-end.
- **Change ID:** owner-controlled-document-sharing
- **PRD refs:** FR-003, FR-006, FR-009, FR-011, US-01, NFR-03, NFR-09, NFR-10
- **Prerequisites:** S-04
- **Parallel with:** —
- **Blockers:** —
- **Unknowns:** —
- **Risk:** Sharing must not silently widen access to past versions or downloads, including for auditors and administrators.
- **Status:** proposed

### S-06: Independently verify one shared version and its access records

- **Outcome:** An authorized auditor can inspect one shared version’s uploader and access records and independently verify both its receipt and its access-log evidence without trusting the application badge; altered, insufficient or unverifiable evidence is not reported as verified.
- **Change ID:** independent-shared-document-audit
- **PRD refs:** FR-005, FR-012, FR-013, US-01, NFR-03, NFR-04, NFR-05, NFR-09, NFR-10
- **Prerequisites:** S-05, F-01
- **Parallel with:** S-07, S-10
- **Blockers:** —
- **Unknowns:** —
- **Risk:** Evidence supplied solely by the system being audited must not be accepted as an independent trust reference; the checks must honor the agreed evidence boundaries.
- **Status:** proposed

### S-07: Add an authorized immutable revision

- **Outcome:** Users with revision-upload permission can explicitly confirm a validated new version under the same logical document identity, receive its receipt and retain prior content and upload attribution unchanged; read-only recipients cannot revise.
- **Change ID:** permissioned-document-revision
- **PRD refs:** FR-004, FR-005, FR-006, US-01, NFR-01, NFR-02, NFR-03, NFR-06, NFR-09, NFR-10
- **Prerequisites:** S-05
- **Parallel with:** S-06, S-10
- **Blockers:** —
- **Unknowns:** —
- **Risk:** A revision must not overwrite earlier evidence or accidentally make a previous current version readable without historical access.
- **Status:** proposed

### S-08: Inspect permitted historical versions

- **Outcome:** Users with historical access can inspect the complete revision timeline and open any permitted past version through the same gates; authorized auditors can inspect and independently verify version-specific upload and access evidence across the history.
- **Change ID:** permissioned-version-history
- **PRD refs:** FR-011, FR-008, FR-010, FR-012, FR-013, US-01, NFR-02, NFR-03, NFR-04, NFR-05, NFR-08, NFR-09, NFR-10
- **Prerequisites:** S-06, S-07
- **Parallel with:** S-10
- **Blockers:** —
- **Unknowns:** —
- **Risk:** Historical navigation must not leak content or evidence for versions outside the viewer’s grants.
- **Status:** proposed

### S-09: Download only explicitly permitted versions

- **Outcome:** Readers with a download grant can download a permitted current version, or a historical version when they also have historical access, only after successful verification and immutable event recording; absent grants and failed checks deny delivery.
- **Change ID:** verified-permissioned-download
- **PRD refs:** FR-009, FR-010, FR-012, US-01, NFR-01, NFR-03, NFR-04, NFR-05, NFR-09, NFR-10
- **Prerequisites:** S-08
- **Parallel with:** S-10
- **Blockers:** —
- **Unknowns:** —
- **Risk:** A direct download path must not bypass controls already enforced by the document reader.
- **Status:** proposed

### S-10: Find only accessible documents

- **Outcome:** Users can browse a paginated library and filter by title, upload date or original uploader identity, with results restricted to accessible documents and measured against the agreed responsiveness, browser and accessibility requirements.
- **Change ID:** permission-filtered-document-library
- **PRD refs:** FR-007, US-01, NFR-03, NFR-08, NFR-09, NFR-10
- **Prerequisites:** S-05
- **Parallel with:** S-06, S-07, S-08, S-09, S-11
- **Blockers:** —
- **Unknowns:** —
- **Risk:** Filtering and pagination must not expose private titles, identities or counts through search results.
- **Status:** proposed

### S-11: Review owner-visible activity

- **Outcome:** Owners can inspect who opened or downloaded their own documents and when, including auditors’ activity, without viewing-duration tracking or access to other owners’ logs; the report draws from the immutable, verifiable records already exercised by auditing.
- **Change ID:** owner-document-activity-report
- **PRD refs:** FR-014, FR-012, US-01, NFR-03, NFR-09, NFR-10
- **Prerequisites:** S-06, S-09
- **Parallel with:** S-10
- **Blockers:** —
- **Unknowns:** —
- **Risk:** An owner-specific reporting permission must not become a general permission to inspect unrelated audit logs.
- **Status:** proposed

Parallel with means dependency-independent work once all prerequisites of both items are satisfied, not immediate permission to run both now. Shared changes still need coordination during planning. In particular S-06, S-07 and S-10 can proceed independently after S-05, but quality-driven ordering places S-06 first.

The scope boundaries above are outcome contracts, not designs. Evidence trust assumptions, practical large-file validation and preview behavior, concurrency and event-delivery semantics must be resolved and tested in the relevant plans; they are not fabricated product decisions or preconditions to starting those plans. F-01 establishes what independent verification can and cannot attest, including how missing or stale evidence is treated. An access event must not claim that a person actually read content merely because delivery was authorized or attempted.

Release checks apply throughout: no content before all three gates pass; indefinite retention; ledger survival across restarts/upgrades; readiness before requests; the file-size and response targets; the required desktop browser coverage; and the agreed accessibility conformance. Each consuming plan must include the applicable NFR acceptance checks, not defer correctness or accessibility to a final polish slice. The chosen automatic delivery policy must not expose unfinished workflows or bypass these checks. Real identity/email and hosting configuration will be required for live operation; no known service-access blockage was reported, and live credentials are not assumed already available.

## Backlog Handoff

| Roadmap ID | Change ID | Suggested issue title | Ready for `/10x-plan` | Notes |
|---|---|---|---|---|
| F-01 | integrity-evidence-contract | Agree the evidence and denial checks | yes | Run `/10x-plan integrity-evidence-contract` |
| F-02 | durable-ready-workflow-environment | Make the first workflow safely runnable | no | Complete prerequisites: F-01 |
| S-01 | approved-user-sign-in | Admit approved identities | no | Complete prerequisites: F-01, F-02 |
| S-02 | audited-membership-management | Manage membership with attributable changes | no | Complete prerequisites: S-01 |
| S-03 | confirmed-private-document-upload | Commit a private document with a receipt | no | Complete prerequisites: S-02, F-01, F-02 |
| S-04 | verified-audited-document-preview | Read a private version through all access gates | no | Complete prerequisites: S-03, F-01, F-02 |
| S-05 | owner-controlled-document-sharing | Share explicit document permissions | no | Complete prerequisites: S-04 |
| S-06 | independent-shared-document-audit | Independently verify one shared version and its access records | no | Complete prerequisites: S-05, F-01 |
| S-07 | permissioned-document-revision | Add an authorized immutable revision | no | Complete prerequisites: S-05 |
| S-08 | permissioned-version-history | Inspect permitted historical versions | no | Complete prerequisites: S-06, S-07 |
| S-09 | verified-permissioned-download | Download only explicitly permitted versions | no | Complete prerequisites: S-08 |
| S-10 | permission-filtered-document-library | Find only accessible documents | no | Complete prerequisites: S-05 |
| S-11 | owner-document-activity-report | Review owner-visible activity | no | Complete prerequisites: S-06, S-09 |

These are stable change identifiers, not pre-created change folders. Only F-01 is currently ready. A proposed item is waiting on unfinished work, not necessarily a stakeholder decision; none is marked blocked because no blocking product unknown has been identified.

## Open Roadmap Questions

There are no unresolved cross-cutting product or sequencing questions. Preserve the PRD’s accepted exception verbatim rather than reopening it as a blocker:

1. **Accepted delivery-budget exception** — Timeline-cost acknowledgment: accepted exception. The user chose full-time development without a fixed delivery budget. No numeric week estimate or multi-week cost acknowledgment was supplied. The schema expects an integer week count, so downstream generation must preserve this caveat rather than fabricate an estimate. The user explicitly accepted finishing with this unconstrained budget. Owner: user. Status: accepted; not a request to impose a deadline.

Roadmap disposition: accepted; blocks no items. No estimates are introduced.

## Parked

- **Viewing-duration tracking** — Why parked: PRD Non-Goals; record opening and downloading, not duration.
- **Ownership transfer** — Why parked: PRD Non-Goals; retain owner-only sharing even if the owner leaves, with the accepted limitation.

No mandatory requirement is parked. Unrequested capabilities are not silently added to scope or treated as newly agreed exclusions.

## Done
