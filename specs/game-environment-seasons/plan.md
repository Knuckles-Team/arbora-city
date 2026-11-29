# GAME-ENVIRONMENT-SEASONS — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Season system manages seasonal changes. The system handles spring, summer, autumn, and winter types, seasonal transitions, and seasonal effects on the world.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Weather system. Rendering engine.
- **Storage**: In-memory season state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Environment subsystem.
- **Performance Goals**: Season transition within one minute.
- **Constraints**: Simple visual changes at MVP. No complex ecological simulation.
- **Scale/Scope**: Four seasons with smooth transitions.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/environment/seasons/
├── spring.ts             # Spring season (new)
├── summer.ts             # Summer season (new)
├── autumn.ts             # Autumn season (new)
├── winter.ts             # Winter season (new)
├── transition.ts         # Season transition (new)
├── foliage.ts            # Foliage change (new)
├── impact.ts             # Season impact (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Seasons must compile. Transitions must be smooth.

## Production caller chain

Entry: `src/game/environment/seasons/spring.ts`. Season system used by world.

## Cross-repo seams

None.
