# GAME-ENVIRONMENT-CLOCK — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Clock system manages the in-game timekeeping. The system handles clock tick advancement, time progression, and clock-based event triggers.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Environment time.
- **Storage**: In-memory environment state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Environment subsystem.
- **Performance Goals**: Tick within one second.
- **Constraints**: Simple clock at MVP.
- **Scale/Scope**: One clock per server.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/environment/clock/
├── tick.ts             # Clock ticking (new)
├── progress.ts         # Time progression (new)
├── event.ts            # Time-based event (new)
└── index.ts            # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Clock must compile. Events must trigger.

## Production caller chain

Entry: `src/game/environment/clock/tick.ts`. Used by time.

## Cross-repo seams

None.
