# GAME-ITEMS-CONSUMABLES — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Consumable system manages all consumable items. The system handles consumable definitions, effect application, buff timers, and consumable inventory.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Player inventory.
- **Storage**: In-memory consumable data.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Item subsystem.
- **Performance Goals**: Effect application within one hundred milliseconds.
- **Constraints**: Simple consumable effects at MVP. No stacking buffs.
- **Scale/Scope**: Up to fifteen consumable types.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/items/consumables/
├── define.ts             # Consumable definition (new)
├── use.ts                # Consumable usage (new)
├── duration.ts           # Buff duration (new)
├── end.ts                # Buff end (new)
├── stack.ts              # Buff stacking (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Consumables must compile. Buffs must expire correctly.

## Production caller chain

Entry: `src/game/items/consumables/define.ts`. Used by player stats.

## Cross-repo seams

None.
