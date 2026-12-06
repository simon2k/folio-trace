# Repository Guidelines

FolioTrace is a business-document audit application. This repository currently contains a React Router 8/React 19 TypeScript frontend scaffold and product/integrity specifications; an isolated NestJS readiness foundation and local immudb environment are present; product document/auth/access-log workflows are not implemented.

## Non-negotiable product rules

- Treat @context/foundation/prd.md as the requirement source: unauthorized users must not read documents or logs; failed or unavailable integrity checks must never appear as verified.
- Block previews and downloads until verification succeeds, and block a view or download if its required access event cannot be recorded. Historical access and download permission are separate grants.
- Do not mistake @scripts/verify-integrity-contract.mjs for runtime security verification: it validates the specification and scenario catalogue only. Keep its outcomes aligned with @context/foundation/integrity-evidence-contract.md and @context/foundation/integrity-evidence-scenarios.json.
- Keep change-scoped plans and reviews in `context/changes/<change-id>/`; edit cross-change documents in `context/foundation/` in place. See @context/foundation/README.md.

## Commands

- `npm run dev` starts the React Router development server.
- `npm run build` produces client and server bundles; `npm run start` serves the built server.
- `npm run typecheck` generates route types and runs strict TypeScript checking.
- `node --test scripts/verify-integrity-contract.test.mjs` tests the integrity-contract validator; `node scripts/verify-integrity-contract.mjs` checks the current contract/catalogue pair. No repository-wide test or lint script is defined in @package.json.
- `npm --prefix server ci`, `npm --prefix server run typecheck`, and `npm --prefix server test` install/check/build/test the isolated NestJS package.
- `node --test scripts/workflow-environment.test.mjs` checks orchestration/configuration; `node scripts/verify-workflow-environment.mjs all` performs isolated Docker readiness/durability/upgrade and dirty-context packaging checks. Failures retain disposable fixtures; never remove developer volumes to make a check pass.
- `node scripts/init-workflow-environment.mjs` generates ignored local credentials only when absent; `docker compose up --build -d` starts the local stack. Ordinary `docker compose down` preserves data; never append `--volumes` for ordinary shutdown.

## Layout and conventions

- Route declarations live in @app/routes.ts; route modules live in `app/routes/`, with generated `./+types/<route>` imports. The shared document shell and error boundary are in @app/root.tsx; Tailwind styles start in @app/app.css.
- TypeScript uses strict checking, ES modules, and the `~/*` alias for `app/*` per @tsconfig.json. React Router currently has server-side rendering enabled in @react-router.config.ts, despite the SPA intention recorded in @context/foundation/tech-stack.md; inspect the active config before changing rendering behavior.
- The README summarizes the current scaffold; use @context/foundation/prd.md and @context/foundation/roadmap.md for FolioTrace scope. `build/` and `.react-router/` are generated and ignored.

## Commits and review

Recent commits use Conventional Commit prefixes, often scoped (for example, `docs(integrity):`, `fix(integrity):`, `test(integrity-evidence-contract):`). Before committing, run the applicable commands above and review changes against the PRD guardrails. The checks-only @.github/workflows/verify.yml runs package, contract and isolated Docker checks; it never deploys.

The global readiness guard is an availability prerequisite, not authorization or document verification. The Go SDK under `tools/ledger-fixture/` is provisioning/synthetic verification tooling only. Keep its retained checkpoint separate from the ledger/API; never silently enroll missing trust. Normal runtime images must exclude the guarded test fixture.
