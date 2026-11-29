# GAME-NPC-TASKS — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

NPC task system manages NPC tasks. The system handles task assignment, task execution, task priorities, task completion, and task failure.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: NPC AI.
- **Storage**: In-memory NPC state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: NPC subsystem.
- **Performance Goals**: Task operation within one second.
- **Constraints**: Simple task at MVP. No complex dependencies.
- **Scale/Scope**: All NPCs can have tasks.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/npc/tasks/
├── assign.ts             # Task assignment (new)
├── execute.ts            # Task execution (new)
├── complete.ts           # Task completion (new)
├── fail.ts               # Task failure (new)
├── prioritize.ts         # Prioritization (new)
├── interrupt.ts          # Task interrupt (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Tasks must compile. Execution must be correct.

## Production caller chain

Entry: `src/game/npc/tasks/assign.ts`. Tasks used by NPC AI.

## Cross-repo seams

None.
