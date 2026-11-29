# GAME-ECONOMY-AUCTIONS — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Auction system manages item auctions. The system handles auction creation, bid placement, auction timing, auction completion, and item delivery.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Economy shops. Currency. Player inventory.
- **Storage**: In-memory auction data.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Economy subsystem.
- **Performance Goals**: Bid processing within one second.
- **Constraints**: Simple auction at MVP. No complex reserve prices.
- **Scale/Scope**: Up to ten active auctions at once.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/economy/auctions/
├── create.ts             # Auction creation (new)
├── bid.ts                # Bid placement (new)
├── timer.ts              # Auction timer (new)
├── complete.ts           # Auction completion (new)
├── deliver.ts            # Item delivery (new)
├── transfer.ts           # Money transfer (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Auctions must compile. Bidding must be fair.

## Production caller chain

Entry: `src/game/economy/auctions/create.ts`. Used by economy system.

## Cross-repo seams

None.
