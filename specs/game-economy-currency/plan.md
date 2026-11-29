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

## Project Structure

```
src/economy/currency/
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

Entry: `src/economy/currency/create.ts`. Wallet system used by shop and economy.

## Cross-repo seams

None.
