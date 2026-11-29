# GAME-PATHFINDING-ASTAR — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

A* system manages pathfinding using the A* algorithm. The system handles path calculation, heuristic function configuration, and path smoothing.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Pathfinding core. Physics engine.
- **Storage**: In-memory navigation data.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Pathfinding subsystem.
- **Performance Goals**: Path calculation within one hundred milliseconds.
- **Constraints**: Simple A* at MVP. No complex heuristics.
- **Scale/Scope**: All NPCs use A* pathfinding.


## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/pathfinding/a-star/
├── calculate.ts          # Path calculation (new)
├── heuristic.ts          # Heuristic function (new)
├── smooth.ts             # Path smoothing (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

A* must compile. Paths must be optimal.

## Production caller chain

Entry: `src/pathfinding/a-star/calculate.ts`. Used by pathfinding.

## Cross-repo seams

None.
