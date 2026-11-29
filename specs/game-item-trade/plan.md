# GAME-ITEMS-TRADE — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Item trade system manages player-to-player item trading. The system handles trade initiation, trade confirmation, and trade completion with inventory update.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: NPC trade. Player inventory.
- **Storage**: In-memory item state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Item subsystem.
- **Performance Goals**: Trade within two seconds.
- **Constraints**: Simple trade at MVP.
- **Scale/Scope**: Two players trading.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/items/trade/
├── initiate.ts         # Trade initiation (new)
├── confirm.ts          # Trade confirmation (new)
├── complete.ts         # Trade completion (new)
└── index.ts            # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Item trade must compile. Completion must work.

## Production caller chain

Entry: `src/game/items/trade/initiate.ts`. Used by items.

## Cross-repo seams

None.
