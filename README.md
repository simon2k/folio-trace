# FolioTrace

FolioTrace is a planned business-document audit application for tracking document versions, access history, and evidence of integrity. The intended users are internal auditors and compliance officers. **This repository is not yet a working audit product:** it currently contains the React Router frontend starter, product plans, and a specification-level integrity-evidence validator. An isolated NestJS environment foundation is being added under `server/`; it does not yet implement authentication, document storage, product access routes, or a verification service.

## Current stack

- React Router 8, React 19, TypeScript, Vite, and Tailwind CSS 4.
- npm with `package-lock.json`; Node.js 24 is specified in `.tool-versions` and the Dockerfile.
- The checked-in React Router configuration currently enables server-side rendering (`ssr: true`). The [tech-stack plan](context/foundation/tech-stack.md) describes an intended SPA frontend and separate NestJS backend; that architecture has not been implemented here.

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
resources after success. Other lifecycle modes are not implemented yet and fail
explicitly. Run `docker compose --profile tools run --rm ledger-tools test` for
the compiled provisioner policy tests.
