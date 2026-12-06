# F-02 verification evidence

## Scope and limits

Local development environment only. No product documents, authorization, access logging, independent production custody or deployment is implemented or certified. Manual checks 5.1–5.3 remain pending; this file is an evidence/runbook package, not a second Progress checklist.

## Development evidence, 2026-12-06

- Node 24.14.0, npm 11.9.0, Docker Engine 29.9.3, Compose 5.7.0, Linux amd64. Docker is available through approved escalation; the initial sandbox denial was not a missing daemon.
- Step 1.1 (`81f7d67`): root/server clean locked installs, both package builds/typechecks, two named configuration tests and local credential-generation test passed. Frontend root lock and SSR setting were preserved.
- Pinned image manifests resolved for immudb 1.12.2 and 1.12.1, Node 24.14.0 Alpine, Go 1.25.0 Alpine and BusyBox 1.37.0 musl. Actual digests are recorded in the checked-in Docker/Compose definitions.
- `docker compose config --quiet`, `docker compose build`, `docker compose --profile tools run --rm ledger-tools test` and `docker compose up --build -d` succeeded. The two compiled Go tests reject privileged/inactive/cross-database probe users and unknown/enabled retention. Repeated `docker compose run --rm ledger-provision` succeeded without changing existing credentials/history.
- The frontend returned the starter page at localhost:3000. The API's real pinned-ledger readiness returned HTTP 200. Only frontend/API loopback ports were published; the ledger uses the internal network and named volume.
- Five named server tests cover configuration, authenticated/read-only probe behavior, denied/malformed/oversized/timed-out/wrong-database responses, global guard handler non-execution/recovery and diagnostic redaction.
- Five Node environment tests cover private/distinct secret generation, non-replacement, default Compose provisioning/isolation, invalid orchestration inputs, timeout/nonzero propagation, refusal to adopt existing projects and verification fixture configuration parity.
- `node scripts/verify-workflow-environment.mjs readiness` passed the live isolated cold-start/denial/recovery scenario. It checks normal-runtime sentinel absence, test-handler invocation counts, wrong password/database denial, and non-destructive repeat provisioning. The fixture uses a unique project, synthetic credentials and ephemeral loopback ports; successful resources are removed, never developer volumes.

## Diagnosed failure

The first isolated run failed because Compose `extends` in the verification override did not inherit the base file's API environment. The fixture exited before binding a port. A focused failing configuration-parity test reproduced this; explicit fixture environment/dependency/network wiring fixed it, and the full readiness rehearsal then passed. This is an implementation/configuration defect caught by required tests, not evidence of a shared workflow defect. The original failed project was retained for diagnosis; no production/developer data was affected.

## Remaining gates

Durability/backup/upgrade harness, packaging regressions, CI, full cross-phase implementation review and publication remain incomplete. Readiness is availability only, never document-integrity verification. Final manual instructions will be completed against the implemented and published revision; no PR/deployment is claimed yet.
