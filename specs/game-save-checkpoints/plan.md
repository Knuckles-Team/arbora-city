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

## Project Structure

```
src/save/checkpoints/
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

Entry: `src/save/checkpoints/create.ts`. Used by save/load.

## Cross-repo seams

None.
