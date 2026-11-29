# GAME-SCALE-MONITORING — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Scale monitoring tracks the health and performance of all meshed servers. The system monitors CPU, memory, network, player count, and message bus throughput. Automated alerts trigger scaling actions when thresholds are exceeded.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Scale architecture. All game systems.
- **Storage**: In-memory metrics.
- **Testing**: Vitest contract tests.
- **Target Platform**: Game servers. Web browser for dashboards.
- **Project Type**: Monitoring subsystem.
- **Performance Goals**: Metrics collection within one second.
- **Constraints**: Simple threshold-based alerts. No machine learning at MVP.
- **Scale/Scope**: Monitor up to one hundred meshed servers.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/scale/monitoring/
├── cpu.ts                # CPU metrics (new)
├── memory.ts             # Memory metrics (new)
├── network.ts            # Network metrics (new)
├── players.ts            # Player metrics (new)
├── bus.ts                # Bus metrics (new)
├── alert.ts              # Threshold alerts (new)
├── autoscale.ts          # Auto-scale trigger (new)
├── dashboard.ts          # Health dashboard (new)
├── history.ts            # History logging (new)
├── report.ts             # Performance report (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Monitoring must compile. Metrics collection must not impact gameplay.

## Production caller chain

Entry: `src/game/scale/monitoring/cpu.ts`. Monitor collects metrics from all servers.

## Cross-repo seams

None.
