# GAME-ECONOMY-LOANS — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Loan system manages player loans. The system handles loan application, loan approval, interest rate calculation, and loan repayment tracking.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Economy shops. Economy currency.
- **Storage**: In-memory loan data.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Economy subsystem.
- **Performance Goals**: Loan operation within one second.
- **Constraints**: Simple loans at MVP. No complex loan types.
- **Scale/Scope**: One active loan per player.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/economy/loans/
├── apply.ts              # Application (new)
├── approve.ts            # Approval (new)
├── interest.ts           # Interest calculation (new)
├── repay.ts              # Repayment (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Loans must compile. Interest must be accurate.

## Production caller chain

Entry: `src/game/economy/loans/apply.ts`. Used by economy.

## Cross-repo seams

None.
