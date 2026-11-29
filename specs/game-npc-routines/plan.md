# GAME-NPC-ROUTINES — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Routine system manages NPC daily routines. The system handles routine definitions, routine scheduling, routine execution, and routine randomization.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: NPC AI. Schedule. Sleep.
- **Storage**: In-memory NPC state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: NPC subsystem.
- **Performance Goals**: Routine update within one second.
- **Constraints**: Simple routines at MVP. No complex scheduling.
- **Scale/Scope**: All NPCs have daily routines.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/npc/routines/
├── define.ts             # Routine definition (new)
├── execute.ts            # Routine execution (new)
├── schedule.ts           # Time scheduling (new)
├── randomize.ts          # Routine randomization (new)
├── break.ts              # Routine breaking (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Routines must compile. Execution must work.

## Production caller chain

Entry: `src/game/npc/routines/define.ts`. Used by NPC AI.

## Cross-repo seams

None.
