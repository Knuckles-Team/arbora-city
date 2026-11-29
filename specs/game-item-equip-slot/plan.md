# GAME-ITEMS-EQUIP-SLOT — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Equip slot system manages item equipment slots. The system handles slot assignment per item type, slot switching, and slot validity checking.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Items. Player inventory.
- **Storage**: In-memory item state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Item subsystem.
- **Performance Goals**: Switch within one hundred milliseconds.
- **Constraints**: Simple slots at MVP.
- **Scale/Scope**: Up to ten equipment slots.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/items/equip-slot/
├── assign.ts           # Slot assignment (new)
├── switch.ts           # Slot switching (new)
├── validate.ts         # Slot validation (new)
└── index.ts            # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Equip slot must compile. Validation must work.

## Production caller chain

Entry: `src/game/items/equip-slot/assign.ts`. Used by items.

## Cross-repo seams

None.
