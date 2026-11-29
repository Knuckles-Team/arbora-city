# GAME-ECONOMY-BANK — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Bank system manages player bank accounts. The system handles bank account creation, deposits, withdrawals, and balance display.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Economy shops. Player profiles.
- **Storage**: In-memory bank data.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Economy subsystem.
- **Performance Goals**: Operation within one second.
- **Constraints**: Simple bank at MVP. No interest.
- **Scale/Scope**: One bank account per player.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/economy/bank/
├── create.ts             # Account creation (new)
├── deposit.ts            # Depositing (new)
├── withdraw.ts           # Withdrawal (new)
├── balance.ts            # Balance display (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Bank must compile. Balance must be accurate.

## Production caller chain

Entry: `src/game/economy/bank/create.ts`. Used by economy shops.

## Cross-repo seams

None.
