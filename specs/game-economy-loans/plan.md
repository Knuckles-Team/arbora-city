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

## Project Structure

```
src/economy/loans/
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

Entry: `src/economy/loans/apply.ts`. Used by economy.

## Cross-repo seams

None.
