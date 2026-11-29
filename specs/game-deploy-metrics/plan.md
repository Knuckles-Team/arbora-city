# GAME-DEPLOY-METRICS — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Metrics system monitors server health. The system handles CPU monitoring, memory monitoring, alert thresholds, and metrics dashboard.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Deploy automation. Scale monitoring.
- **Storage**: In-memory metrics data.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web server.
- **Project Type**: Deploy subsystem.
- **Performance Goals**: Metrics update within one second.
- **Constraints**: Simple metrics at MVP. No complex alerting.
- **Scale/Scope**: All deployed servers monitored.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/deploy/metrics/
├── cpu.ts                # CPU collection (new)
├── memory.ts             # Memory collection (new)
├── players.ts            # Player collection (new)
├── threshold.ts          # Threshold (new)
├── alert.ts              # Alert (new)
├── dashboard.ts          # Dashboard (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Metrics must compile. Updates must be timely.

## Production caller chain

Entry: `src/game/deploy/metrics/cpu.ts`. Used by deploy automation.

## Cross-repo seams

None.
