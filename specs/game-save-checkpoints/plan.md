# GAME-SAVE-CHECKPOINTS — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Checkpoint system manages game checkpoints. The system handles checkpoint creation, checkpoint loading, checkpoint markers on map, and auto-checkpoints.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Save/load system.
- **Storage**: Cloud-stored checkpoint data.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Persistence subsystem.
- **Performance Goals**: Checkpoint within one second.
- **Constraints**: Simple checkpoint at MVP. No complex checkpoint trees.
- **Scale/Scope**: Up to ten checkpoints per player.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/save/checkpoints/
├── create.ts             # Creation (new)
├── load.ts               # Loading (new)
├── marker.ts             # Map marker (new)
├── auto.ts               # Auto checkpoint (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Checkpoints must compile. Loading must work.

## Production caller chain

Entry: `src/game/save/checkpoints/create.ts`. Used by save/load.

## Cross-repo seams

None.
