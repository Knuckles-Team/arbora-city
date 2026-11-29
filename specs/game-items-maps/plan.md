# GAME-ITEMS-MAPS — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Map system manages map items. The system handles map types, map display on HUD, map markers, and map annotations.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Player inventory. HUD system.
- **Storage**: In-memory map data.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Item subsystem.
- **Performance Goals**: Map display within one hundred milliseconds.
- **Constraints**: Simple 2D maps at MVP. No 3D maps.
- **Scale/Scope**: Up to thirty map types.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/items/maps/
├── define.ts             # Map definition (new)
├── open.ts               # Map opening (new)
├── player.ts             # Player position (new)
├── marker.ts             # Map marker (new)
├── items.ts              # Item icons (new)
├── close.ts              # Map closing (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Maps must compile. Display must be clear.

## Production caller chain

Entry: `src/game/items/maps/define.ts`. Used by player inventory.

## Cross-repo seams

None.
