# GAME-ECONOMY-CURRENCY — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Currency system manages player money. The system handles currency types, wallet management, balance tracking, and financial transactions.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Player inventory. Shop system.
- **Storage**: Cloud-stored money data.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Economy subsystem.
- **Performance Goals**: Transaction within one second.
- **Constraints**: Single currency at MVP. Multiple currencies later.
- **Scale/Scope**: Up to one million players with wallets.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/economy/currency/
├── create.ts             # Wallet creation (new)
├── query.ts              # Balance query (new)
├── add.ts                # Money addition (new)
├── remove.ts             # Money removal (new)
├── transfer.ts           # Money transfer (new)
├── spend.ts              # Spending (new)
├── earn.ts               # Earning (new)
├── history.ts            # Transaction history (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Currency must compile. Balance calculations must be accurate.

## Production caller chain

Entry: `src/game/economy/currency/create.ts`. Wallet system used by shop and economy.

## Cross-repo seams

None.
