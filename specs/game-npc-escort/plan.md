# GAME-NPC-ESCORT — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Escort system manages NPC escort behavior. The system handles escort pathfinding, escort following, escort protection, and escort AI.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: NPC AI. Pathfinding.
- **Storage**: In-memory NPC state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: NPC subsystem.
- **Performance Goals**: Escort response within one second.
- **Constraints**: Simple escort at MVP. No complex pathfinding.
- **Scale/Scope**: Up to five escorted NPCs.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/npc/escort/
├── assign.ts             # Assignment (new)
├── follow.ts             # Following (new)
├── path.ts               # Pathfinding (new)
├── protect.ts            # Protection (new)
├── cancel.ts             # Cancellation (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Escort must compile. Following must work.

## Production caller chain

Entry: `src/game/npc/escort/assign.ts`. Used by NPC AI.

## Cross-repo seams

None.
