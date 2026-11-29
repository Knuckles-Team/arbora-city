# GAME-NPC-FLEE — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Flee system manages NPC fleeing behavior. The system handles flee trigger conditions, flee path calculation, and flee destination selection.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: NPC AI. Pathfinding.
- **Storage**: In-memory NPC state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: NPC subsystem.
- **Performance Goals**: Flee response within one second.
- **Constraints**: Simple flee at MVP.
- **Scale/Scope**: All NPCs can flee.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/npc/flee/
├── trigger.ts            # Flee trigger (new)
├── path.ts               # Flee path (new)
├── destination.ts        # Flee destination (new)
├── stop.ts               # Flee stop (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

NPC flee must compile. Pathfinding must work.

## Production caller chain

Entry: `src/game/npc/flee/trigger.ts`. Used by NPC AI.

## Cross-repo seams

None.
