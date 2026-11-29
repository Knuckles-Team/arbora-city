# GAME-PLAYER-INVENTORY — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Player inventory manages items owned by a player. The system handles item storage, equipment management, and inventory display.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Player profiles. Item definitions (GAME-ITEMS).
- **Storage**: Cloud-stored inventory data.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Inventory subsystem.
- **Performance Goals**: Inventory load within one second.
- **Constraints**: No trade system at MVP. No real-time inventory sync.
- **Scale/Scope**: Up to five hundred items per player inventory.


## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/inventory/
├── load.ts               # Inventory loading (new)
├── add.ts                # Item addition (new)
├── remove.ts             # Item removal (new)
├── equip.ts              # Item equipping (new)
├── unequip.ts            # Item unequipping (new)
├── display.ts            # Inventory display (new)
├── search.ts             # Inventory search (new)
├── move.ts               # Slot moving (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Inventory must compile. Slot management must be consistent.

## Production caller chain

Entry: `src/inventory/load.ts`. Called from player UI.

## Cross-repo seams

None.
