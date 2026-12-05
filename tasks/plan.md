# Document management and verification — draft delivery plan

**Scope:** All 12 stories across the five supplied epics. This is a plan for a new product, not an instruction to start implementation. The order below is proposed; it does not remove any story from scope.

## What should work first

An uploader submits a file and receives a receipt. A reader later opens that specific revision and sees whether the retrieved bytes match the recorded upload. This is the first useful demonstration: listing documents or showing a green badge alone would not demonstrate integrity.

## Delivery order

| Milestone | Stories | Depends on | Demonstration |
|---|---|---|---|
| 1. Start the stack and preserve a record | US-1.1–1.3 | None | One Compose command starts React, NestJS and immudb on an isolated network. The API does not accept application traffic before ledger readiness. A test record and its proof remain verifiable after recreation and a supported upgrade using the named volume. |
| 2. Establish identity and role boundaries | US-5.1 | 1; agreed permission matrix | An authenticated uploader passes an upload authorization check; a reader cannot upload and cannot retrieve restricted audit data by directly calling the API. Repeat the checks against real routes as each ships. |
| 3. Upload and receive a verifiable receipt | US-2.1–2.2 | 1–2; agreed upload limits | Drop one file of each supported type. Retrieve a receipt for its committed revision; a disallowed or oversized upload yields no success receipt. |
| 4. Read one verified revision | US-3.2–3.3 | 3; agreed proof trust model | Open a PDF or text revision in the browser. Show success only when the served bytes and their ledger proof both verify for the requested revision. Exercise mismatch and unavailable-proof cases. |
| 5. Find documents and revisit versions | US-3.1, US-2.3, US-4.1 | 3 for search and version creation; 4 for historical reading | Find a document by title, author or date across pages. Upload a second revision under the same ID; both revisions remain separately readable and verifiable. |
| 6. Account for access | US-4.2, US-5.1 | 2 and 4; 5 for historical-access tests | An auditor can distinguish views from downloads and identify the account, revision and time. A reader cannot inspect the restricted log. Release only after every content-serving path passes this check. |

Audit semantics must be agreed **before** building the reader, even though the full audit demonstration comes later. Search can be planned independently of revision history once document identity and metadata are agreed.

## Decisions before implementation

- **Trust boundary:** Is a check performed by NestJS sufficient, or must a client or auditor verify the receipt independently? Decide who holds the trusted ledger state and what happens if it is missing. A proof of recorded bytes does not authenticate the document's author or establish that its contents are true.
- **Identity and permissions:** How do accounts sign in? Can readers open every document or only assigned ones? Can auditors read document contents as well as logs? Agree allow/deny examples before designing routes.
- **Upload and preview:** Set a maximum file size and decide what readers see for each accepted format. Accepting DOCX for storage does not necessarily require rendering DOCX in the browser. Validate proposed limits against the ledger with representative files before promising them.
- **Audit meaning and failure:** Define a view or download in observable terms (for example, content released to an authenticated account, not proof a person read it). Decide how retries and preview range requests count, and whether an audit-write failure must prevent release. An append-only event alone is not proof of personal non-repudiation.
- **Permanent records:** Confirm which document and access metadata may be retained and for how long before accepting real data.

## Review gate

The [verification checklist](./todo.md) maps stories to testable outcomes. No delivery task is complete or approved to start. Review the trust boundary and access policy first: both affect receipts, reader behavior and what evidence auditors can rely on.
