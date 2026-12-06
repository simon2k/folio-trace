# Integrity evidence contract

## Scope and claims

This is the F-01 acceptance contract, not implemented application security. The accompanying integrity-evidence-scenarios.json catalogue records expected results, never observed security test outcomes. Its checker validates specification consistency only. Independent verification checks evidence without relying on the application badge. No legal certification or absolute non-repudiation is claimed.

Document inclusion establishes that particular committed content belongs to a stated ledger state. Consistency establishes extension of a trusted prior state. Neither proves accurate physical-world attribution, current freshness or complete real-world access history. Report completeness is a separate, bounded claim. Tamper evidence does not prevent copying, deletion, service denial or exfiltration by a compromised host.

## Trust boundaries

The adversary may control the application server, ledger host and their responses. The auditor retains trusted reference evidence and runs verification outside that operator's control. An application Administrator is not automatically an auditor custodian. Checkpoint provenance, ledger identity and authorized custody are recorded during explicit independent enrollment; a first-use reference obtained solely from the adversary is not trusted.

Keep validated references across restarts. Advance append-only only after successful consistency validation; never silently replace a higher position or conflicting digest. Lost or compromised references require explicit independently justified recovery/re-enrollment, with a disclosed gap, not an automatic reset. An operator signature alone cannot repair lost trust. Do not rely solely on mutable verifier code delivered by the application being audited. Concrete custody and proof mechanisms remain downstream implementation obligations, not services supplied by F-01.

## Evidence requirements

Document evidence binds ledger/database identity, logical document and immutable version identity, exact-byte digest plus algorithm identifier, transaction identity, bound metadata and inclusion/consistency proofs to a trusted checkpoint with custody provenance. Preview transformations cannot stand in for verification of original bytes. Event evidence binds actor identity, action, document/version, application-recorded timestamp and transaction identity. Committing these fields establishes their recorded integrity, not the physical actor or clock's truth.

A completeness claim names a verifier-checkable authorized-scope predicate, ledger identity, document/version/event selection, ledger-ordered lower and upper boundaries and their edge interpretation. For example (10,40] excludes transaction 10 and includes 40. A trusted checkpoint anchors the upper bound. Coverage must establish every committed matching record exactly once, including provable empty results and uninterrupted pagination. Bind proofs to predicate, both boundaries and trusted state. Redaction/filtering must preserve authorized-scope coverage without exposing unrelated records. A server count, page list or selected inclusion proofs alone is insufficient. If coverage cannot be independently checked, completeness is unverifiable, even if individual records verify.

Recorded-time filters do not prove wall-clock completeness. Post-boundary and never-recorded events are outside the claim. A frozen valid state, unseen fork or post-checkpoint omission may be undetectable without new independent observations. Describe the verified bound explicitly; never promote historical evidence to an unqualified latest/complete claim.

## Verification outcomes

- verified: the stated scoped claim has sufficient valid evidence relative to independently trusted references; identify its exact bound.
- failed: evidence contradicts its committed binding or an independently retained trusted history. This does not necessarily attribute the cause to a person.
- unverifiable: evidence/trust/coverage is absent, unavailable, unsupported or insufficient. Never display Verified for this outcome.

Catalogue not-evaluated means that claim is not assessed in that scenario; it is not success. Historical version verification can succeed at a stated bound while retaining a newer current checkpoint. Reject rollback of a claimed current ledger, not the mere age of historical content. Completeness and individual integrity results are reported separately.

## Access decision

For the honest enforcement path, no content bytes are released unless current permission for the exact document version/action, integrity verification and durable immutable recording of the required access event all succeed. Unknown authorization or recording outcomes deny access. Bind all gates to the same target. Recheck before delivery when the target or relevant grant changes; retries and caches must not bypass gates. Historical download requires both history and download grants. Auditor and Administrator roles confer no global document-access override. Owners alone share documents; reading, revision, historical and download grants remain distinct.

The mandatory event means a committed authorized release/open/download attempt before bytes are delivered. A later transport failure does not erase it or prove receipt or human reading. Denied actions are not successful opens/downloads; optional denial diagnostics are not newly mandated audit events. This contract does not promise honest-path enforcement by a fully compromised operator.

## Acceptance scenarios

The JSON catalogue is the sole scenario outcome table. Exercise all variants specified within each case; the checker cannot assess prose truth or actual proof validity.

- FR-005: IEC-001, IEC-002, IEC-003, IEC-007, IEC-013, IEC-015.
- FR-010 and NFR-04: IEC-001, IEC-002, IEC-003, IEC-005, IEC-008, IEC-014, IEC-018.
- FR-012 and NFR-05: IEC-001, IEC-004, IEC-010, IEC-011, IEC-016.
- FR-013: IEC-004, IEC-006, IEC-007, IEC-012, IEC-017, IEC-018.
- NFR-03: IEC-009, IEC-014, IEC-015, IEC-016.

## Downstream obligations

- S-01: establish explicit approved identity/admission and permission boundaries; identity success is not a document grant. Test unauthorized variants IEC-009.
- S-03: bind durable committed original bytes, version, metadata and receipt; test IEC-001 through IEC-003 and IEC-013/015, including allowed file sizes/formats from the PRD.
- S-04: enforce and adversarially test all release gates, caches and retries: IEC-001/002/008/009/010/011/016. Include verification unavailability and indeterminate commits. Test the actual authorization decision point and delivery binding.
- S-06: provide independently checkable receipt and bounded log evidence with isolated verifier/custody: IEC-004 through IEC-007, IEC-012/015/017/018. Demonstrate coverage mechanisms rather than assuming query completeness is built in.
- Later revision/history/download slices inherit IEC-013/014/016 and all three gates. Owner reports retain the recorded-attempt meaning and cannot label records proof of human reading.

Each downstream implementation must validate its chosen proof implementation and versions, negative/adversarial behavior, permission privacy and custody recovery. Passing this catalogue's checker does not satisfy those runtime acceptance tests. No storage, authentication, deployment or cryptographic algorithm is implemented here.

## Sources

Accessed 2026-12-06. These sources describe underlying mechanisms; the access policy, claim bounds and acceptance obligations above are FolioTrace policy derived from its PRD and user-approved threat boundary.

- [Official verified reads](https://immudb.io/docs/develop/reading/): ordinary retrieval and SDK proof-verifying operations differ.
- [immudb technical paper](https://codenotary.s3.amazonaws.com/Research-Paper-immudb-CodeNotary_v3.0.pdf): inclusion/consistency proofs and retained client/auditor states. Not evidence this application is secure.
- [Historical verifier advisory](https://github.com/codenotary/immudb/security/advisories/GHSA-672p-m5jq-mrh8): proof verification itself needs correctness testing; no SDK is installed by F-01.
