# GAME-TELEMETRY-PROFILING — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Performance profiling system tracks game performance metrics. The system handles FPS tracking, frame time measurement, and memory usage monitoring.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Telemetry core. Rendering engine.
- **Storage**: In-memory telemetry state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Telemetry subsystem.
- **Performance Goals**: Update within one frame.
- **Constraints**: Simple profiling at MVP.
- **Scale/Scope**: All sessions profiled.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/telemetry/performance/
├── fps.ts                # FPS tracking (new)
├── frametime.ts          # Frame time tracking (new)
├── memory.ts             # Memory tracking (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Profiling must compile. Metrics must be accurate.

## Production caller chain

Entry: `src/game/telemetry/performance/fps.ts`. Used by telemetry.

## Cross-repo seams

None.
