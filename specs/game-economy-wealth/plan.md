# GAME-ECONOMY-WEALTH — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Wealth system tracks player net worth. The system handles asset valuation, liability tracking, net worth calculation, and wealth display.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Economy currency. Economy loans. Economy bank.
- **Storage**: In-memory economy state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Economy subsystem.
- **Performance Goals**: Calculation within one second.
- **Constraints**: Simple wealth at MVP. No real-time valuation.
- **Scale/Scope**: One wealth record per player.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/economy/wealth/
├── calc.ts               # Net worth calc (new)
├── assets.ts             # Asset tracking (new)
├── liabilities.ts        # Liability tracking (new)
├── display.ts            # Net worth display (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Wealth must compile. Calculations must be accurate.

## Production caller chain

Entry: `src/game/economy/wealth/calc.ts`. Used by economy currency.

## Cross-repo seams

None.
