# FolioTrace

FolioTrace is a planned business-document audit application for tracking document versions, access history, and evidence of integrity. The intended users are internal auditors and compliance officers. **This repository is not yet a working audit product:** it currently contains the React Router frontend starter, product plans, and a specification-level integrity-evidence validator. An isolated NestJS environment foundation under `server/` provides readiness/admission infrastructure but does not implement authentication, document storage, product access routes, or a verification service.

## Current stack

- React Router 8, React 19, TypeScript, Vite, and Tailwind CSS 4.
- npm with `package-lock.json`; Node.js 24 is specified in `.tool-versions` and the Dockerfile.
- The checked-in React Router configuration currently enables server-side rendering (`ssr: true`). The [tech-stack plan](context/foundation/tech-stack.md) describes an intended SPA frontend and separate NestJS backend; the separate NestJS foundation is present, but the frontend remains SSR.

## Run the scaffold

```bash
npm ci
npm run dev
```

The development server is available at `http://localhost:5173` by default. The home route still displays the upstream React Router welcome page.

Other commands:

| Command | Purpose |
| --- | --- |
| `npm run typecheck` | Generate route types and run strict TypeScript checks. |
| `npm run build` | Create the client and server bundles in `build/`. |
| `npm run start` | Serve the built app; run `npm run build` first. |
| `node scripts/verify-integrity-contract.mjs` | Validate the integrity contract and scenario catalogue for specification consistency; **not** a cryptographic or runtime security check. |
| `node --test scripts/verify-integrity-contract.test.mjs` | Run the validator's Node.js tests. |

There is no repository-wide `test` or `lint` npm script yet.

## Repository map

- `app/` — current React Router application; routes are declared in `app/routes.ts`.
- `context/foundation/` — living product requirements, roadmap, stack decisions, and integrity-evidence contract.
- `context/changes/` — change-scoped plans and verification notes.
- `scripts/` — integrity-contract validator/tests and local environment tooling.
- `server/` — isolated NestJS package; `npm --prefix server ci`, `npm --prefix server test`, and `npm --prefix server run typecheck`. No document routes are implemented.
- `Dockerfile` — builds and runs the **current frontend scaffold**, not the planned full product.

Start with the [PRD](context/foundation/prd.md) for requirements and guardrails, the [roadmap](context/foundation/roadmap.md) for delivery slices, and the [integrity evidence contract](context/foundation/integrity-evidence-contract.md) for the proposed verification outcomes and acceptance scenarios. In particular, failed or unavailable checks must not be presented as verified; previews and downloads require successful verification and a recordable access event.

## Local workflow environment (foundation only)

```bash
node scripts/init-workflow-environment.mjs
docker compose up --build -d
```

The generator creates a private `.env` only if absent. Never commit it or use these
credentials in production. The unchanged frontend listens on localhost:3000 and
the separate API on localhost:3001. `/health/live` means process liveness;
`/health/ready` probes the configured ledger and returns 503 when unavailable.
Neither endpoint verifies a document. No document or access-log routes exist.

Ordinary `docker compose down` preserves ledger data. **Do not add `--volumes`**
to ordinary shutdown; never delete the ledger volume to resolve a startup failure.
The required one-shot provisioner refuses conflicting existing accounts/settings.
The API receives only read-only probe credentials. The ledger has no published
ports. Full production backup/custody and product gates remain downstream work.

Run `node scripts/verify-workflow-environment.mjs readiness` for an isolated
failure/recovery rehearsal. It creates a unique disposable project and synthetic
credentials, retains failed fixtures for diagnosis, and deletes only its own
resources after success. Run `docker compose --profile tools run --rm ledger-tools test` for
the compiled provisioner policy tests.


### Synthetic durability and upgrade rehearsals

Prerequisites: Node 24.14.0, npm, Docker Engine with Compose supporting `!override`
(2.24.4+; tested 5.7.0), registry access, and free disk space for pinned images and
several disposable ledger copies. Run from the repository root:

```bash
npm ci && npm --prefix server ci
npm run typecheck && npm run build
npm --prefix server run typecheck && npm --prefix server test
node --test scripts/verify-integrity-contract.test.mjs scripts/workflow-environment.test.mjs
node scripts/verify-integrity-contract.mjs
node scripts/verify-workflow-environment.mjs all
```

Individual modes: `readiness`, `durability`, `upgrade`. `all` also tests dirty
Docker contexts using harmless sentinels. Missing Docker, failed proofs, timeout,
or failed commands are failures, never successful skips. No product data is used.
The checks-only GitHub workflow invokes these same commands, with no deploy job.

- **Readiness:** cold API startup, rejected credentials/database, stopped ledger,
  recovery, test-only guarded handler counts, and failed-provisioner startup denial.
  The sentinel is only in the verification image; normal API has no such route.
- **Durability:** SDK-verified writes and historical reads after graceful restart,
  SIGKILL/container recreation, then cold full-volume backup and fresh-volume restore.
- **Upgrade:** synthetic immudb 1.12.1 → 1.12.2, both digest-pinned; pre-upgrade
  cold backup, retained checkpoint, historical proof validation and new verified append.
  The older version has no host ports, uses an isolated internal network and never
  handles real data. Only this specific pair is rehearsed; arbitrary upgrades are not certified.

Every verification tool process loads retained manifest/checkpoint state from a
separate tool-only volume. Missing, malformed, conflicting or wrong-identity state
fails closed; it is never reset/re-enrolled to pass. SDK proof mutation must fail.
Success prints sanitized transaction counts and writes `.workflow-evidence/*.json`
(ignored, no credentials) with input fingerprint, version/digest pins and durations.
Success removes only that invocation's synthetic project/volumes. Developer data
is not adopted. Failure retains the disposable project and private temporary directory
printed by the runner. Do not publish that directory: it contains synthetic credentials.

### Failure diagnosis and cold restore limits

Use the exact failed `f02-test-*` project and private `.env` path printed by the
runner, with `docker compose --project-name <project> --env-file <private-dir>/.env
-f compose.yaml -f compose.verify.yaml ...`. Inspect `ps` and sanitized API logs;
never paste full `config`, `inspect`, credentials, raw ledger data or tokens into reports.
Do not reseed or delete verifier state to repair a failed proof. Keep failed backup
and state volumes intact for diagnosis. Run a fresh rehearsal under a new project
rather than changing a failed fixture's trust reference.

The automated cold restore stops the ledger after all writers exit, copies its
entire data directory to a separate backup volume, copies that into a **fresh**
restore volume, starts the pinned server there, and verifies against the separately
retained state before a new verified append. Never back up a running directory or
downgrade a directory already changed by an upgrade. For a failed upgrade, recover
only from the pre-upgrade cold copy into a new volume, retaining its original verifier
state; investigate identity/proof failures rather than accepting a new checkpoint.
These are disposable rehearsal mechanics, not an operator-approved production
backup/restore policy. Explicitly delete a diagnosed failed test project only after
checking its exact name and labels; never apply destructive cleanup to `foliotrace-local`.

Readiness and synthetic SDK verification do **not** implement document authorization,
preview/download blocking, access-event recording, independent production custody,
or evidence completeness. SIGKILL is not hardware power-loss certification. Retention
is disabled, but indefinite operational preservation still needs a production plan.
Request diagnostics measure server request duration only: NFR-08 library/preview
measurements (including preview after file transfer) remain downstream acceptance work.
