# GAME-DEPLOY-AUTOMATION — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

One-click deploy automates the entire server deployment pipeline. A single click builds the Docker container, pushes it to the registry, provisions infrastructure, and starts the server. Supports cloud providers, bare metal, and self-hosted deployments.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: None at MVP. Container runtime.
- **Storage**: In-memory deploy state. Git-stored configs.
- **Testing**: Vitest contract tests.
- **Target Platform**: Command-line tool for deploy operator.
- **Project Type**: Deployment subsystem.
- **Performance Goals**: One-click deploy completes within sixty seconds.
- **Constraints**: Docker and Docker Compose. Kubernetes optional later.
- **Scale/Scope**: Up to one hundred simultaneous deployments.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/deploy/
├── deploy.ts             # One-click deploy (new)
├── build.ts              # Container build (new)
├── push.ts               # Registry push (new)
├── provision.ts          # Infrastructure (new)
├── config.ts             # Deploy config (new)
├── status.ts             # Deploy status (new)
├── rollback.ts           # Deploy rollback (new)
├── multi-region.ts       # Multi-region deploy (new)
├── healthcheck.ts        # Health check (new)
├── scale-deploy.ts       # Deploy scaling (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Deploy automation must compile. One-click deploy must work end-to-end.

## Production caller chain

Entry: `src/game/deploy/deploy.ts`. The deploy tool is the operator's interface.

## Cross-repo seams

None.
