---
project: FolioTrace
context_type: greenfield
product_type: web-app
target_scale:
  users: small
timeline_budget:
  mvp_weeks: null # No fixed delivery budget; explicitly unconstrained.
  hard_deadline: null
  after_hours_only: false
created: 2026-12-05
updated: 2026-12-05
checkpoint:
  current_phase: 8
  phases_completed: [1, 2, 3, 4, 5, 6, 7]
  gray_areas_resolved:
    - topic: "Project context"
      decision: "New product — start from scratch"
    - topic: "Role model"
      decision: "Reader, Uploader, Auditor and Administrator; a person may hold multiple roles."
    - topic: "Account admission"
      decision: "Only explicitly invited or approved accounts."
    - topic: "Document visibility"
      decision: "Documents are limited per user and can be shared with other users."
    - topic: "New versions"
      decision: "Owners grant read-only or revision-upload access when sharing; access alone no longer permits revisions."
    - topic: "Sharing"
      decision: "Only the document owner may share with other approved users."
    - topic: "Auditor visibility"
      decision: "Auditors need document access; logs are limited to those documents."
    - topic: "Delivery budget"
      decision: "No timing constraints specified by the user; no fixed week count."
    - topic: "Owner activity report"
      decision: "Show who opened or downloaded the document; do not track viewing duration."
    - topic: "First-release priorities"
      decision: "Everything mandatory, including the owner report."
    - topic: "Additional sign-in method"
      decision: "Email sign-in link without a password, alongside the chosen external provider."
    - topic: "Permission-change history"
      decision: "Administrator access and role changes require immutable records of who changed what and when."
    - topic: "Ownership transfer"
      decision: "Retain owner-only sharing without ownership transfer."
    - topic: "Permission-history visibility"
      decision: "Administrators only."
    - topic: "Upload confirmation"
      decision: "Require explicit confirmation before committing the upload."
    - topic: "Receipt verification"
      decision: "Auditors must be able to verify receipts independently of the application's verification badge."
    - topic: "Author filter"
      decision: "Use the original uploader's identity."
    - topic: "Preview coverage"
      decision: "Require in-browser previews for PDF, DOCX, TXT and JSON."
    - topic: "Download access"
      decision: "Owners separately grant download permission; reading access alone does not grant downloads."
    - topic: "Verification failure"
      decision: "Block previews and downloads until verification succeeds."
    - topic: "Historical access"
      decision: "Owners separately grant access to historical versions."
    - topic: "Access-log failure"
      decision: "Block a view or download if its required event cannot be recorded."
    - topic: "Log verification"
      decision: "Independent access-log verification is required."
    - topic: "Auditor activity in owner report"
      decision: "Display auditors' access events to the document owner as well."
    - topic: "Maximum file size"
      decision: "100 MB."
    - topic: "Retention"
      decision: "Retain document versions and audit logs indefinitely; no planned deletion."
    - topic: "Explicit exclusions"
      decision: "Keep only viewing-duration tracking and ownership transfer excluded; no additional exclusions or capabilities confirmed."
  frs_drafted: 14
  quality_check_status: warned
---

# Shape notes: FolioTrace

## Vision & Problem Statement

Business documents can be modified without others knowing. Internal auditors and compliance officers need to track documents, check their integrity, and review access history so unnoticed changes do not undermine an audit.

The permission, verification and audit rules remain the same if the user base grows to 100 times its initial size.

## User & Persona

Primary persona: internal auditor or compliance officer reviewing document integrity and access history. Auditing and compliance for business documents are the main purpose.

## Success Criteria

### Primary

- After a document is uploaded, shared and revised, an authorized auditor with separately granted historical access can inspect all versions, identify who uploaded or accessed each version and when, and verify that neither document versions nor their logs have been tampered with.

### Secondary

- The document owner can see who opened or downloaded the document. This is mandatory for the first release despite being a secondary success outcome. Viewing duration is excluded.

### Guardrails

- Users cannot read documents or logs without the required access and role.
- Failed or unavailable integrity checks must never display "Verified."
- Previews and downloads are blocked until verification succeeds.
- A view or download is blocked if its required access event cannot be recorded.

## User Stories

### US-01: Auditor verifies a shared document and its history

- **Given** a business document has been uploaded, shared with an auditor who has also been granted historical access, accessed and given a new version
- **When** that authorized auditor reviews it
- **Then** they can open every version, see who uploaded or accessed each version and when, and verify the integrity of both the document versions and their logs.

#### Acceptance Criteria

- Every version is available to the authorized auditor.
- Upload and access history identifies who performed the actions and when.
- Failed or unavailable integrity checks must not show "Verified."
- Previews and downloads remain blocked until verification succeeds and the required access event can be recorded.

## Functional Requirements

These requirements format the supplied backlog and confirmed decisions. All are mandatory for the first release. The primary story is confirmed, and all fourteen requirements have completed the challenge round. Operational requirements from Epic 1 remain recorded under Forward: technical-roadmap, with durability and startup-readiness outcomes captured below.

### Identity and access

- FR-001: Invited or approved users can sign in through the chosen external provider or a passwordless email sign-in link to access the application. Priority: must-have
  > Socrates: An invited auditor may not have or be allowed to use the chosen provider. Resolution: add passwordless email sign-in links.
- FR-002: Administrators can manage user access and assign multiple roles to a person, with immutable records of who changed what and when that only Administrators may inspect. Priority: must-have
  > Socrates: Without permission-change history, an auditor may not know who granted access. Resolution: require immutable records of administrator access and role changes; the user restricts inspection to Administrators.
- FR-003: Document owners can share their private documents with other approved users; other users cannot share those documents onward. Priority: must-have
  > Socrates: If the owner leaves, no one can share the document with a new auditor. Resolution: retain owner-only sharing without ownership transfer; the limitation is accepted.

### Ingestion and revisions

- FR-004: Uploaders can drag and drop PDF, DOCX, TXT and JSON documents with file-type and size validation, and must explicitly confirm before committing the upload. Priority: must-have
  > Socrates: A valid file may still be the wrong confidential document to record permanently. Resolution: require explicit confirmation before committing an upload.
- FR-005: Uploaders can receive the unique transaction ID and cryptographic proof for a committed upload, and authorized auditors can verify the receipt independently of the application's verification badge. Priority: must-have
  > Socrates: A receipt alone may not provide the independent check auditors need. Resolution: independent receipt verification is required.
- FR-006: Owners can grant read-only or revision-upload access when sharing; users with revision-upload permission can upload a new version under the same logical document ID without overwriting prior versions. Priority: must-have
  > Socrates: A person invited only to read or audit could otherwise introduce revisions. Resolution: separate read-only and revision-upload permissions; this supersedes the earlier rule allowing every person with access to add versions.

### Discovery and reading

- FR-007: Users can browse a paginated library of accessible documents and filter by title, upload date or original uploader's identity. Priority: must-have
  > Socrates: "Author" could mean the writer or uploader, producing misleading audit results. Resolution: the filter refers to the original uploader's identity.
- FR-008: Users can read accessible PDF, DOCX, TXT and JSON documents in an in-browser viewer without first downloading them locally. Priority: must-have
  > Socrates: Previewing every accepted format expands the first-release viewer scope. Resolution: retain mandatory in-browser previews for all four formats.
- FR-009: Readers with separate owner-granted download permission can download accessible documents; downloading past versions also requires historical access. Priority: must-have
  > Socrates: Downloaded copies can be retained or shared outside the application's access controls. Resolution: require separate owner-granted download permission.
- FR-010: Readers can see an integrity-verification result for a requested document version; failed or unavailable checks never display "Verified," and previews and downloads are blocked until verification succeeds. Priority: must-have
  > Socrates: Displaying content despite a failed or unavailable check could lead someone to trust it. Resolution: block previews and downloads until verification succeeds.
- FR-011: Users with separately owner-granted historical access can view the complete revision timeline of an accessible document and open any historical version. Priority: must-have
  > Socrates: Older versions may contain information the owner did not intend to share with a new recipient. Resolution: require separate owner-granted historical access.

### Audit and owner activity

- FR-012: Auditors can inspect immutable records of who uploaded or accessed each accessible document version and when, including every view and download event; a view or download is blocked if its required event cannot be recorded. Priority: must-have
  > Socrates: Delivering content when recording fails would leave incomplete audit history. Resolution: block the requested view or download if the required event cannot be recorded.
- FR-013: Auditors can independently verify that the access logs for accessible documents have not been tampered with, without relying solely on this application's verification result. Priority: must-have
  > Socrates: Relying solely on the application's result may not satisfy independent audit needs. Resolution: require independent access-log verification.
- FR-014: Document owners can see who opened or downloaded their own documents, including auditors' access events, without viewing-duration tracking. Priority: must-have
  > Socrates: Showing auditors' activity could reveal an ongoing audit to the owner. Resolution: display auditor access events to owners as well.

## Non-Functional Requirements

- NFR-01: The maximum supported document file size is 100 MB.
- NFR-02: Document versions and audit logs are retained indefinitely, with no planned deletion.
- NFR-03: Users cannot read documents or logs without the required access and role.
- NFR-04: Failed or unavailable integrity checks never display "Verified"; previews and downloads remain blocked until verification succeeds.
- NFR-05: No document view or download is allowed if its required immutable access event cannot be recorded.
- NFR-06: Committed ledger history and cryptographic proofs survive service restarts and upgrades.
- NFR-07: At startup, the application does not accept document requests before its ledger is ready.
- NFR-08: Library/search results and document previews target 10 seconds, with an upper limit of 15 seconds. Library/search timing starts with the user's request; document-preview timing starts after file transfer finishes and applies to supported files up to 100 MB. File-transfer time is excluded from the preview limit.
- NFR-09: The application supports the latest two major desktop versions of Chrome, Edge, Firefox and Safari.
- NFR-10: The application conforms to WCAG 2.2 AA.

The user requires no additional privacy constraints beyond the existing requirements.

## Business Logic

The app allows viewing or downloading only when the user has permission for that document version and action, its integrity is verified, and the access event is successfully recorded in the immutable audit log.

## Access Control

Users sign in with an external identity provider or a passwordless email sign-in link. The chosen external provider is recorded under Forward: tech-stack.

Only explicitly invited or approved accounts may access the application. Successful sign-in alone does not grant application access.

| Role | Confirmed capabilities |
|---|---|
| Reader | Read accessible documents; inspect past versions only with historical access; download only with download permission; add revisions only with revision-upload permission. |
| Uploader | Reader capabilities, plus upload new documents; revision uploads require permission on the existing document. |
| Auditor | Read accessible documents and permitted versions, independently verify receipts, and inspect access logs limited to those documents; historical access and revision-upload permission are separately granted. |
| Administrator | Manage user access and roles, and inspect administrator access/role-change history. |

A person may hold multiple roles.

Administrator access and role changes must produce immutable records of who changed what and when. Only Administrators may inspect those records; this does not implicitly grant global document access.

Documents are limited per user and can be shared with other users. Owners grant read-only or revision-upload access when sharing. Access alone does not permit adding a revision; earlier versions remain unchanged and available. This supersedes the earlier rule allowing anyone with document access to upload revisions. Uploading a new document remains an Uploader capability.

Owners separately grant download permission. Permission to read a document in the browser or upload revisions does not itself grant permission to download it. These are application permissions, not a guarantee that a person allowed to view content cannot copy it.

Owners separately grant historical access. Reading access alone does not grant access to historical versions, including for Auditors. Downloading a historical version requires both historical access and download permission.

Only the document owner may share a document with other approved users. Auditors must receive document access like other users; their access to logs is limited to those documents. The Auditor role does not override document privacy.

Document owners can inspect who opened or downloaded their own documents, including auditors' activity. This mandatory owner-specific permission does not grant access to other documents' logs.

## Non-Goals

- Viewing-duration tracking — the user chose to record only opening and downloading events, not how long someone viewed a document.
- Ownership transfer — owner-only sharing remains in force even if the owner leaves; the user accepted this limitation for the first release.

## Open Questions

No unresolved product questions from the shaping interview. The delivery budget is intentionally unconstrained; its numeric week count remains unset rather than estimated.

## Seed backlog

Source: the user's five epics. All twelve stories are in scope for planning. No implementation is authorized at this stage.

- **Upload and versioning (US-2.1–2.3):** Drag and drop PDF, DOCX, TXT, or JSON files with type and size validation. Return a transaction ID and proof for each upload. Keep prior versions under the same logical document ID.
- **Reading and verification (US-3.1–3.3):** Browse a paginated library by title, upload date, or author. Preview documents in the browser and show a verification badge when the retrieved version passes its integrity check.
- **History and access records (US-4.1–4.2):** Open a historical revision from its timeline. Record who viewed or downloaded which document and when.
- **Permissions (US-5.1):** Restrict uploads and access to audit logs by role. The backlog names Uploader, Reader, and Auditor as examples.

## Timing notes

The user stated: "I don't have constraints for that" when asked for a delivery budget for the full five-epic first release. Development is full time. No fixed week count or delivery deadline is agreed; do not infer a three-week commitment. The null week count records an explicitly unconstrained budget rather than an estimated duration.

## Naming

FolioTrace is an assistant-generated working name, requested by the user. It combines the document focus with traceable history. Brand and domain availability have not been checked.

## Forward: tech-stack

The user specified Docker, React, NestJS, and immudb.

Authentication preference: Google sign-in plus passwordless email sign-in links.

## Forward: technical-roadmap

- **Operations (US-1.1–1.3):** Start all three services with Docker Compose on an isolated network; retain ledger data across restarts and upgrades with a named volume; accept API traffic only after database readiness.
- **Ingestion and retrieval (US-2.2, US-3.3):** The backlog proposes computing SHA-256 on upload, appending payload and metadata to immudb, and verifying the proof against ledger state on retrieval.
- **Access and auditing (US-4.2, US-5.1):** The backlog proposes immutable access-event records in immudb and role enforcement through NestJS guards.

## Quality cross-check

Finalized with the user's explicit acceptance on 2026-12-05.

- Access Control: present; roles, account admission and document-specific permissions are captured.
- Business Logic: present; the user's one-sentence rule is preserved verbatim.
- Project artifacts: present; all ten greenfield product sections and the resume checkpoint are populated.
- Timeline-cost acknowledgment: accepted exception. The user chose full-time development without a fixed delivery budget. No numeric week estimate or multi-week cost acknowledgment was supplied. The schema expects an integer week count, so downstream generation must preserve this caveat rather than fabricate an estimate. The user explicitly accepted finishing with this unconstrained budget.
- Non-Goals: present; viewing-duration tracking and ownership transfer are excluded.
- Preserved behavior: not applicable to this new product.
- Previously open quality targets: resolved; performance timing, browser support, accessibility and privacy scope have been recorded.

Quality status is warned solely to retain the accepted timing/schema caveat. All fourteen requirements have recorded challenge responses. This finalization authorizes neither application implementation nor automatic PRD generation.
