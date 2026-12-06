# Repository Guidelines

FolioTrace is a business-document audit application. This repository currently contains a React Router 8/React 19 TypeScript frontend scaffold and product/integrity specifications; the planned NestJS backend and immudb integration are not present yet.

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

## Layout and conventions

- Route declarations live in @app/routes.ts; route modules live in `app/routes/`, with generated `./+types/<route>` imports. The shared document shell and error boundary are in @app/root.tsx; Tailwind styles start in @app/app.css.
- TypeScript uses strict checking, ES modules, and the `~/*` alias for `app/*` per @tsconfig.json. React Router currently has server-side rendering enabled in @react-router.config.ts, despite the SPA intention recorded in @context/foundation/tech-stack.md; inspect the active config before changing rendering behavior.
- The README is still the upstream starter text; use @context/foundation/prd.md and @context/foundation/roadmap.md for FolioTrace scope. `build/` and `.react-router/` are generated and ignored.

## Commits and review

Recent commits use Conventional Commit prefixes, often scoped (for example, `docs(integrity):`, `fix(integrity):`, `test(integrity-evidence-contract):`). Before committing, run the applicable commands above and review changes against the PRD guardrails. No GitHub Actions workflow is present in this checkout.
