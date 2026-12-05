---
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
---

## Why this stack

FolioTrace is a small-user-base business-document audit application developed solo, full-time, without a fixed delivery deadline. The user selected React Router's official TypeScript framework starter in SPA mode for frontend conventions while retaining a separate NestJS TypeScript backend, immudb ledger, and Docker Compose on a self-hosted server. The starter passes all four registry quality gates; all five readiness statements were confirmed. The registry's verified scaffolding rating applies only to the frontend starter, not the combined application. NestJS must remain the backend; the frontend starter must not replace it or immudb. Integration, Google and passwordless email-link authentication, four-format previews, 100 MB ingestion, and independent document-receipt and access-log verification require subsequent technical planning and validation. Trusted verification checkpoints, durable backups and recovery must be designed; persistent volumes alone are insufficient. Preserve every PRD requirement, including fail-closed authorization, verification and audit recording. GitHub Actions will run checks and automatically deploy after successful checks and merges to main. No payment, live-update, AI or scheduled-job product features were requested; internal processing needs remain subject to technical planning. Match official documentation to pinned versions during scaffolding. This selection authorizes no implementation, provisioning or deployment.
