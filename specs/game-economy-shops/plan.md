# GAME-ECONOMY-SHOPS — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Shop system manages all in-game shops. The system handles shop types, inventory per shop, pricing, buying, selling, and restocking.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Economy currency. Player inventory. Items.
- **Storage**: Cloud-stored shop data.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Economy subsystem.
- **Performance Goals**: Transaction within one second.
- **Constraints**: Simple shop model at MVP. No complex inventory management.
- **Scale/Scope**: Up to one hundred shops with varied inventories.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/economy/shops/
├── define.ts             # Shop definition (new)
├── place.ts              # Shop placement (new)
├── buy.ts                # Shop purchase (new)
├── sell.ts               # Shop sale (new)
├── query.ts              # Shop inventory (new)
├── restock.ts            # Shop restocking (new)
├── prices.ts             # Shop pricing (new)
├── prompt.ts             # Shop prompt (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Shops must compile. Transactions must be consistent.

## Production caller chain

Entry: `src/game/economy/shops/define.ts`. Shop definitions used by game world.

## Cross-repo seams

None.
