# GAME-BUILDINGS-STAIRS — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Staircase and elevator system manages vertical movement within buildings. The system handles stair generation, elevator placement, and floor transitions.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: City buildings. Physics engine.
- **Storage**: In-memory stair data.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser with WebGL2.
- **Project Type**: City engine.
- **Performance Goals**: Floor transition within one hundred milliseconds.
- **Constraints**: Simple stairs at MVP. No complex architectural stairs.
- **Scale/Scope**: Up to ten thousand stairs in buildings.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/buildings/stairs/
├── generate.ts           # Stair generation (new)
├── elevators.ts          # Elevator placement (new)
├── navigate.ts           # Stair navigation (new)
├── ride.ts               # Elevator ride (new)
├── call.ts               # Elevator call (new)
├── count.ts              # Floor counting (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Stairs must compile. Floor transitions must work.

## Production caller chain

Entry: `src/game/buildings/stairs/generate.ts`. Called from city buildings.

## Cross-repo seams

None.
