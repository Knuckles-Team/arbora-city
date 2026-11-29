# GAME-NPC-TASK-TYPES — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Task types system manages NPC task definitions. The system handles task type definitions (guard, patrol, follow, attack), task assignment to NPCs, and task completion tracking.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: NPC AI. NPC tasks.
- **Storage**: In-memory NPC state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: NPC subsystem.
- **Performance Goals**: Assignment within one second.
- **Constraints**: Simple tasks at MVP.
- **Scale/Scope**: Up to five task types.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/npc/task-types/
├── define.ts           # Task definition (new)
├── assign.ts           # Task assignment (new)
├── track.ts            # Task tracking (new)
└── index.ts            # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Task types must compile. Assignment must work.

## Production caller chain

Entry: `src/game/npc/task-types/define.ts`. Used by NPC tasks.

## Cross-repo seams

None.
