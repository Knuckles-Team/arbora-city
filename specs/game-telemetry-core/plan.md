# GAME-TELEMETRY-CORE — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Telemetry system collects and reports game metrics. The system handles metrics collection, data aggregation, report generation, and performance monitoring.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: MCP analytics. Networking.
- **Storage**: In-memory telemetry data.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Analytics subsystem.
- **Performance Goals**: Telemetry update within one second.
- **Constraints**: Simple metrics collection at MVP. No real-time dashboards.
- **Scale/Scope**: All players generate telemetry.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/telemetry/core/
├── framerate.ts          # Framerate collection (new)
├── memory.ts             # Memory collection (new)
├── latency.ts            # Latency collection (new)
├── duration.ts           # Duration collection (new)
├── report.ts             # Reporting (new)
├── actions.ts            # Action collection (new)
├── generate.ts           # Report generation (new)
├── export.ts             # Telemetry export (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Telemetry must compile. Data must be accurate.

## Production caller chain

Entry: `src/game/telemetry/core/framerate.ts`. Telemetry used by analytics system.

## Cross-repo seams

None.
