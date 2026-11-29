# GAME-NPC-PATROL — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Patrol system manages NPC patrol behavior. The system handles patrol route definition, patrol point navigation, patrol timing, and patrol state transitions.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: NPC AI. Pathfinding.
- **Storage**: In-memory NPC state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: NPC subsystem.
- **Performance Goals**: Patrol update within one second.
- **Constraints**: Simple routes at MVP. No complex waypoint systems.
- **Scale/Scope**: Up to fifty patrol routes.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/npc/patrol/
├── define.ts             # Route definition (new)
├── navigate.ts           # Navigation (new)
├── pause.ts              # Pausing (new)
├── loop.ts               # Looping (new)
├── interrupt.ts          # Interruption (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Patrol must compile. Navigation must work.

## Production caller chain

Entry: `src/game/npc/patrol/define.ts`. Used by NPC AI.

## Cross-repo seams

None.
