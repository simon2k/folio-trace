---
bootstrapped_at: '2026-12-05T19:44:14Z'
starter_id: react-router
starter_name: React Router (formerly Remix)
project_name: foliotrace
language_family: js
package_manager: npm
cwd_strategy: subdir-then-move
bootstrapper_confidence: verified
phase_3_status: ok
audit_command: npm audit --json
---

## Hand-off

```yaml
starter_id: react-router
package_manager: npm
project_name: foliotrace
hints:
  language_family: js
  team_size: solo
  deployment_target: self-host
  ci_provider: github-actions
  ci_default_flow: auto-deploy-on-merge
  bootstrapper_confidence: verified
  path_taken: custom
  quality_override: false
  self_check_answers:
    typed: true
    from_official_starter: true
    conventions: true
    docs_current: true
    can_judge_agent: true
  has_auth: true
  has_payments: false
  has_realtime: false
  has_ai: false
  has_background_jobs: false
```

## Why this stack

FolioTrace is a small-user-base business-document audit application developed solo, full-time, without a fixed delivery deadline. The user selected React Router's official TypeScript framework starter in SPA mode for frontend conventions while retaining a separate NestJS TypeScript backend, immudb ledger, and Docker Compose on a self-hosted server. The starter passes all four registry quality gates; all five readiness statements were confirmed. The registry's verified scaffolding rating applies only to the frontend starter, not the combined application. NestJS must remain the backend; the frontend starter must not replace it or immudb. Integration, Google and passwordless email-link authentication, four-format previews, 100 MB ingestion, and independent document-receipt and access-log verification require subsequent technical planning and validation. Trusted verification checkpoints, durable backups and recovery must be designed; persistent volumes alone are insufficient. Preserve every PRD requirement, including fail-closed authorization, verification and audit recording. GitHub Actions will run checks and automatically deploy after successful checks and merges to main. No payment, live-update, AI or scheduled-job product features were requested; internal processing needs remain subject to technical planning. Match official documentation to pinned versions during scaffolding. This selection authorizes no implementation, provisioning or deployment.

## Pre-scaffold verification

| Signal | Value | Severity | Notes |
| --- | --- | --- | --- |
| npm package | `create-react-router` v8.5.3; metadata modified 2026-11-24T18:39:46.896Z | fresh | Queried `npm view create-react-router version` and `npm view create-react-router time.modified`. Metadata modification is not necessarily this version’s publication date. |
| GitHub repo | Not run | N/A | Registry docs URL is https://reactrouter.com, not a GitHub repository URL. |

Initial sandboxed npm queries failed with `EAI_AGAIN registry.npmjs.org` and could not write `/home/simon/.npm/_logs`. Both read-only queries succeeded when retried with approved network access. No repository recency date was inferred from the CLI source inspection.

## Scaffold log

**Registry-resolved invocation**: `npx create-react-router@latest .bootstrap-scaffold --yes --package-manager npm`

**Actual invocation**: `npm_config_yes=true npm_config_cache=/tmp/foliotrace-npm-cache npx create-react-router@latest .bootstrap-scaffold --yes --package-manager npm --no-git-init --no-agent-skills`

**Safety adjustment**: Added the official CLI switches disabling Git initialization and agent skill installation, consistent with bootstrapper’s no-Git-history/no-agent-tooling scope. Confirmed in [official CLI source](https://raw.githubusercontent.com/remix-run/react-router/main/packages/create-react-router/index.ts). The registry itself was not edited. npm cache was redirected to a temporary directory. CLI-reported version: 8.5.3.

**Strategy**: subdir-then-move — temporary-directory scaffold followed by conflict-aware move into the current repository.

**Exit code**: 0

**Files moved**: 17 project files, plus the installed `node_modules` tree (5,395 file/symlink entries).

**Conflicts (.scaffold siblings)**: none

**.gitignore handling**: moved silently; no pre-existing root `.gitignore`.

**.bootstrap-scaffold cleanup**: deleted after successful move; no leftovers.

**Planning preservation**: SHA-256 snapshots confirm all 8 pre-existing files under `context/` and `tasks/` are byte-for-byte unchanged before adding this verification log. Existing Git metadata was not modified; no scaffold `.git` directory was produced.

### Move record

| Path | Action |
| --- | --- |
| `.dockerignore` | moved |
| `.gitignore` | moved |
| `Dockerfile` | moved |
| `README.md` | moved |
| `app/app.css` | moved |
| `app/root.tsx` | moved |
| `app/routes/home.tsx` | moved |
| `app/routes.ts` | moved |
| `app/welcome/logo-dark.svg` | moved |
| `app/welcome/logo-light.svg` | moved |
| `app/welcome/welcome.tsx` | moved |
| `node_modules` | moved dependency tree |
| `package-lock.json` | moved |
| `package.json` | moved |
| `public/favicon.ico` | moved |
| `react-router.config.ts` | moved |
| `tsconfig.json` | moved |
| `vite.config.ts` | moved |

### CLI stdout

Terminal escape sequences and 1330 repetitive progress-animation lines removed; substantive output retained.

```text
create-react-router v8.5.3

      ◼  Shell is not interactive. Using default options. This is equivalent to running with the --yes flag.
      ◼  Directory: Using .bootstrap-scaffold as project directory

      ◼  Using default template See https://github.com/remix-run/react-router-templates for more
 ██████  Template copying...
      ✔  Template copied
      ◼  Skipping agent skill. You can add it later from https://github.com/remix-run/react-router/tree/main/.agents/skills/react-router.

 ██████  Dependencies installing with npm...
      ✔  Dependencies installed

  done   That's it!

         Enter your project directory using cd ./.bootstrap-scaffold
         Check out README.md for development and deploy instructions.

         Join the community at https://remix.run/discord
```

### CLI stderr

```text
npm warn EBADENGINE Unsupported engine {
npm warn EBADENGINE   package: 'create-react-router@8.5.3',
npm warn EBADENGINE   required: { node: '>=22.22.0' },
npm warn EBADENGINE   current: { node: 'v22.14.0', npm: '10.9.2' }
npm warn EBADENGINE }
npm notice
npm notice New major version of npm available! 10.9.2 -> 12.2.3
npm notice Changelog: https://github.com/npm/cli/releases/tag/v12.2.3
npm notice To update run: npm install -g npm@12.2.3
npm notice
```

### Scope and compatibility observations

- Local Node 22.14.0 is below the CLI’s declared minimum of 22.22.0. The CLI completed with an `EBADENGINE` warning; no Node or npm upgrade was performed.
- The untouched starter uses `ssr: true` in `react-router.config.ts`, not the planned SPA mode. It is not the final FolioTrace architecture.
- The generated package and lockfile use `bootstrap-scaffold`, derived from the temporary directory. `foliotrace` remains the intended project identifier. Renaming is a follow-up; no hand-edited scaffold changes were made.
- The official template includes a frontend-only Dockerfile using Node 24 Alpine. This is not the planned Docker Compose/NestJS/immudb stack.
- The default template was downloaded by the CLI and dependencies installed by its normal behavior; no extra installation command was added. The lockfile records the resolved dependencies. The template source was not pinned to a recorded commit.
- No application features, CI workflow, agent instruction files, commits, provisioning or deployment were added. No browser, build, type-check or application acceptance tests were run in this bootstrap pass.

## Post-scaffold audit

**Tool**: `npm audit --json` (temporary npm cache; approved advisory-service network access)

**Exit code**: 0

**Summary**: 0 CRITICAL, 0 HIGH, 0 MODERATE, 0 LOW, 0 INFO.

**Direct vs transitive**: 0 vulnerable direct packages and 0 vulnerable transitive packages; `vulnerabilities` is empty. The report does not supply `metadata.dependencies.direct`, so no total direct-dependency count is inferred.

No advisory findings at audit time. This does not establish application security, runtime compatibility, or compliance with the PRD. No fixes or dependency changes were applied.

### Raw audit stdout

```json
{
  "auditReportVersion": 2,
  "vulnerabilities": {},
  "metadata": {
    "vulnerabilities": {
      "info": 0,
      "low": 0,
      "moderate": 0,
      "high": 0,
      "critical": 0,
      "total": 0
    },
    "dependencies": {
      "prod": 97,
      "dev": 125,
      "optional": 47,
      "peer": 0,
      "peerOptional": 0,
      "total": 221
    }
  }
}
```

**Audit stderr**: empty.

## Hints recorded but not acted on

| Hint | Value |
| --- | --- |
| `team_size` | `"solo"` |
| `deployment_target` | `"self-host"` |
| `ci_provider` | `"github-actions"` |
| `ci_default_flow` | `"auto-deploy-on-merge"` |
| `bootstrapper_confidence` | `"verified"` |
| `path_taken` | `"custom"` |
| `quality_override` | `false` |
| `self_check_answers` | `{"can_judge_agent": true, "conventions": true, "docs_current": true, "from_official_starter": true, "typed": true}` |
| `has_auth` | `true` |
| `has_payments` | `false` |
| `has_realtime` | `false` |
| `has_ai` | `false` |
| `has_background_jobs` | `false` |

## Next steps

The approved base scaffold is complete; dependency auditing passed. Runtime and product verification remain outstanding.

- Use a supported Node version before development or further verification; the CLI requested at least 22.22.0.
- Plan the SPA conversion, package rename to `foliotrace`, and separate NestJS/immudb integration before implementing them. Preserve the PRD’s authorization, verification and audit guarantees.
- Plan GitHub Actions, self-hosted Docker Compose and automatic deployment after passing checks and merging to main. These are recorded preferences, not configured services.
- Configure agent context in a subsequent workflow; bootstrapper did not generate `AGENTS.md` or `CLAUDE.md`.
- Run build, type-check and browser tests once the toolchain is supported. Review the starter Dockerfile before use; it serves the default SSR frontend only.
- No `.scaffold` conflicts require reconciliation. The existing Git repository was preserved, and no commit was made.
