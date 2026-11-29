# GAME-ENVIRONMENT-TIME-SPEED — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Time speed system manages the in-game time progression rate. The system handles day/night cycle speed, day-to-night ratio adjustment, and accelerated time mode.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Environment time. World system.
- **Storage**: In-memory environment state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Environment subsystem.
- **Performance Goals**: Update within one second.
- **Constraints**: Simple time at MVP.
- **Scale/Scope**: One time speed per server.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/environment/time-speed/
├── speed.ts            # Time speed (new)
├── ratio.ts            # Day/night ratio (new)
├── accelerate.ts       # Acceleration (new)
└── index.ts            # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Time speed must compile. Cycle must work.

## Production caller chain

Entry: `src/game/environment/time-speed/speed.ts`. Used by time.

## Cross-repo seams

None.
