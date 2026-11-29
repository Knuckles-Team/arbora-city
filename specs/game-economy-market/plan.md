# GAME-ECONOMY-MARKET — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Market system manages dynamic pricing based on supply and demand. The system handles price fluctuation, market trends, speculation, and arbitrage.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Economy shops. Currency.
- **Storage**: In-memory market data.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Economy subsystem.
- **Performance Goals**: Price update within one second.
- **Constraints**: Simple supply/demand model at MVP. No complex economics.
- **Scale/Scope**: All items have dynamic prices.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/economy/market/
├── price.ts              # Price calculation (new)
├── supply.ts             # Supply update (new)
├── demand.ts             # Demand update (new)
├── fluctuate.ts          # Price fluctuation (new)
├── history.ts            # Price history (new)
├── trends.ts             # Price trends (new)
├── event.ts              # Market event (new)
├── display.ts            # Market display (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Market must compile. Price calculations must be stable.

## Production caller chain

Entry: `src/game/economy/market/price.ts`. Called from shop system.

## Cross-repo seams

None.
