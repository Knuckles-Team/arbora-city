# GAME-NPC-FOLLOW — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Follow system manages NPC follow behavior. The system handles follow commands, follow distance, follow formation, and follow stopping.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: NPC AI. Pathfinding.
- **Storage**: In-memory NPC state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: NPC subsystem.
- **Performance Goals**: Follow response within one hundred milliseconds.
- **Constraints**: Simple follow at MVP. No complex formation.
- **Scale/Scope**: Up to five following NPCs.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/npc/follow/
├── command.ts            # Follow command (new)
├── distance.ts           # Follow distance (new)
├── stop.ts               # Stop following (new)
├── wait.ts               # Waiting (new)
├── stay.ts               # Staying (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Follow must compile. Commands must work.

## Production caller chain

Entry: `src/game/npc/follow/command.ts`. Used by NPC AI.

## Cross-repo seams

None.
