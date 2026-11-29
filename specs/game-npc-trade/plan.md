# GAME-NPC-TRADE — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

NPC trade system manages trading with NPCs. The system handles trade menu display, trade item selection, trade pricing, and trade completion.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: NPC AI. Economy shops. Player inventory.
- **Storage**: In-memory NPC state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: NPC subsystem.
- **Performance Goals**: Trade within one second.
- **Constraints**: Simple trade at MVP. No complex auction.
- **Scale/Scope**: All NPCs can trade.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/npc/trade/
├── open.ts               # Trade menu open (new)
├── select.ts             # Item selection (new)
├── price.ts              # Price calculation (new)
├── complete.ts           # Trade completion (new)
├── cancel.ts             # Trade cancel (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Trade must compile. Pricing must be correct.

## Production caller chain

Entry: `src/game/npc/trade/open.ts`. Used by NPC AI.

## Cross-repo seams

None.
