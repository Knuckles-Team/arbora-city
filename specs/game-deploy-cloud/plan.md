# GAME-DEPLOY-CLOUD — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Cloud deployment integrates with cloud providers (AWS, GCP, Azure, DigitalOcean) for server provisioning. The system handles auto-scaling, resource management, and cost optimization.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Deploy automation.
- **Storage**: Cloud provider APIs.
- **Testing**: Vitest contract tests with cloud mock.
- **Target Platform**: Cloud VMs and containers.
- **Project Type**: Cloud subsystem.
- **Performance Goals**: Cloud provisioning within thirty seconds.
- **Constraints**: Multiple cloud providers. No lock-in.
- **Scale/Scope**: Unlimited cloud resources.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/deploy/cloud/
├── connect.ts            # Cloud connect (new)
├── create.ts             # Cloud instance (new)
├── install.ts            # Server install (new)
├── autoscale.ts          # Auto-scaling (new)
├── destroy.ts            # Cloud destroy (new)
├── costs.ts              # Cost monitoring (new)
├── region.ts             # Region selection (new)
├── monitor.ts            # Cloud health (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Cloud deployment must compile. Provider integration must follow API specs.

## Production caller chain

Entry: `src/game/deploy/cloud/connect.ts`. Called from deploy automation.

## Cross-repo seams

None.
