# GAME-CRAFTING-ENGINE — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Crafting engine executes crafting operations. The system handles craft execution, timers, station interaction, and batch crafting.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Crafting recipes. Player inventory.
- **Storage**: In-memory craft state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Crafting subsystem.
- **Performance Goals**: Craft execution within one second.
- **Constraints**: Simple craft time at MVP. No station requirements.
- **Scale/Scope**: All recipes can be crafted.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/crafting/engine/
├── start.ts              # Craft start (new)
├── progress.ts           # Craft progress (new)
├── complete.ts           # Craft completion (new)
├── cancel.ts             # Craft cancellation (new)
├── batch.ts              # Batch crafting (new)
├── consume.ts            # Ingredient consumption (new)
├── station.ts            # Station crafting (new)
├── accelerate.ts         # Craft acceleration (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Crafting must compile. State management must be consistent.

## Production caller chain

Entry: `src/game/crafting/engine/start.ts`. Called from crafting UI.

## Cross-repo seams

None.
