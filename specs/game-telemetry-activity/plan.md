# GAME-TELEMETRY-ACTIVITY — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Activity tracking system manages player activity events. The system handles activity event capture, activity event categorization, and activity data aggregation.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Telemetry core.
- **Storage**: In-memory telemetry state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web server.
- **Project Type**: Telemetry subsystem.
- **Performance Goals**: Capture within one hundred milliseconds.
- **Constraints**: Simple tracking at MVP. No complex analytics.
- **Scale/Scope**: All player activity tracked.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/telemetry/activity/
├── capture.ts            # Event capture (new)
├── categorize.ts         # Categorization (new)
├── aggregate.ts          # Aggregation (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Activity tracking must compile. Capture must be fast.

## Production caller chain

Entry: `src/game/telemetry/activity/capture.ts`. Used by telemetry.

## Cross-repo seams

None.
