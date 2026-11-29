# GAME-ITEMS-AMMO — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Ammunition system manages all ammo types. The system handles ammo type definitions, ammo pickup, ammo consumption, and ammo types per weapon.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Player inventory. Weapon systems.
- **Storage**: In-memory ammo data.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Item subsystem.
- **Performance Goals**: Ammo pickup within one hundred milliseconds.
- **Constraints**: Simple ammo system at MVP. No ammo weight.
- **Scale/Scope**: Up to ten ammo types.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/items/ammo/
├── define.ts             # Ammo definition (new)
├── pickup.ts             # Ammo pickup (new)
├── consume.ts            # Ammo consumption (new)
├── count.ts              # Ammo count (new)
├── hud.ts                # Ammo HUD (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Ammo must compile. Consumption must match weapon fire.

## Production caller chain

Entry: `src/game/items/ammo/define.ts`. Used by weapon systems.

## Cross-repo seams

None.
