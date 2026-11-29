# GAME-NPC-SHOPPING — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

NPC shopping system manages NPC shopping behavior. The system handles shop visits, item browsing, item purchasing, money spending, and carrying items.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: NPC AI. Shop system. Economy.
- **Storage**: In-memory NPC state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: NPC subsystem.
- **Performance Goals**: Shopping action within one second.
- **Constraints**: Simple shopping at MVP. No complex item selection.
- **Scale/Scope**: Up to three hundred NPCs shop daily.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/npc/shopping/
├── visit.ts              # Shop visit (new)
├── browse.ts             # Shop browsing (new)
├── buy.ts                # Shop purchase (new)
├── spend.ts              # Money spending (new)
├── carry.ts              # Item carrying (new)
├── random.ts             # Shop selection (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Shopping must compile. Money flow must be correct.

## Production caller chain

Entry: `src/game/npc/shopping/visit.ts`. Shopping used by NPC AI.

## Cross-repo seams

None.
