# GAME-WEAPONS-MAGAZINE — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Magazine system manages weapon magazines. The system handles magazine capacity, ammo type per weapon, magazine tracking, and partial magazine info.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Weapons damage. Ammo system.
- **Storage**: In-memory weapon state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Weapon subsystem.
- **Performance Goals**: Magazine update within one hundred milliseconds.
- **Constraints**: Simple tracking at MVP. No complex ammo types.
- **Scale/Scope**: All weapons have magazines.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/weapons/magazine/
├── define.ts             # Capacity definition (new)
├── track.ts              # Ammo tracking (new)
├── hud.ts                # HUD display (new)
├── swap.ts               # Magazine swapping (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Magazine must compile. Tracking must be accurate.

## Production caller chain

Entry: `src/game/weapons/magazine/define.ts`. Used by weapons.

## Cross-repo seams

None.
