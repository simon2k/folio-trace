# Document verification — proposed delivery checklist

Unchecked items are planned work, not completed tests. Milestone numbers refer to the companion plan.

- [ ] **1a · Orchestration and readiness (US-1.1, US-1.3).** Start from a clean environment with one Compose command. Delay immudb readiness and confirm the API serves no document requests until the ledger is ready.
- [ ] **1b · Persistence (US-1.2; after 1a).** Record a known payload and receipt. Recreate containers without removing the volume, then rehearse a supported upgrade with a disposable copy. Verify the original payload and proof after each.
- [ ] **2 · Access boundary (US-5.1; after 1a and role decision).** Test anonymous, Uploader, Reader and Auditor identities against the agreed matrix. Repeat direct API denial checks as each protected route is added.
- [ ] **3a · Immutable receipt (US-2.2; after 1b and 2).** Submit known bytes; compare their independently computed SHA-256 with the committed revision and validate the returned transaction ID and proof. A failed commit must not produce a success receipt.
- [ ] **3b · Drag-and-drop (US-2.1; after 3a).** Exercise PDF, DOCX, TXT and JSON through the UI. Reject unsupported and over-limit inputs; confirm the server also rejects them if UI validation is bypassed.
- [ ] **Checkpoint:** Demonstrate authorized upload, receipt verification after restart, and rejection of an unauthorized upload.
- [ ] **4 · Verified reader (US-3.2–3.3; after 3a and trust decision).** Preview supported content without a manual download. Test valid bytes, mismatched bytes, a proof for another revision and an unavailable verifier. Only the valid case may show “Verified.”
- [ ] **5a · Library (US-3.1; after 3a).** With more documents than fit on one page, check title, date and author filters, stable pagination and an empty result. Apply document visibility rules to search results.
- [ ] **5b · New revision (US-2.3; after 3a).** Upload two different payloads under one logical document ID; show distinct receipts and confirm the first revision remains unchanged.
- [ ] **5c · Historical reader (US-4.1; after 4 and 5b).** Select each entry in the revision timeline; compare the opened bytes and verification result with that revision's receipt, not the latest one.
- [ ] **Checkpoint:** Find a document, open its first revision after uploading its second, and demonstrate that a mismatched proof cannot produce a positive badge.
- [ ] **6 · Audited access (US-4.2, US-5.1; after 2 and 4).** Exercise preview and download of current and historical revisions as a known account. Check immutable events against the agreed counting policy, including retries, audit-store failure and denied access to the log.
- [ ] **Release review:** Repeat the upload → verify → revise → retrieve history → inspect audit flow through Compose, using separate uploader, reader and auditor identities. Review evidence for every story before release.
