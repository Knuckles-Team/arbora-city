# GAME-MECHANICS-CORE — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Core game mechanics define the fundamental rules and state management. The system handles game state, game rules, timers, and core loop management.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: None.
- **Storage**: In-memory game state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Core mechanics.
- **Performance Goals**: State updates within one hundred milliseconds.
- **Constraints**: No multiplayer at MVP. Single-player only.
- **Scale/Scope**: Up to five hundred game entities.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/mechanics/
├── state.ts              # Game state (new)
├── update.ts             # Game update (new)
├── pause.ts              # Game pause (new)
├── resume.ts             # Game resume (new)
├── end.ts                # Session end (new)
├── reset.ts              # Session reset (new)
├── time.ts               # Time tracking (new)
├── save.ts               # State saving (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Core mechanics must compile. Game state must be serializable.

## Production caller chain

Entry: `src/game/mechanics/state.ts`. Called from main game loop.

## Cross-repo seams

None.
