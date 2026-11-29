# GAME-WEAPONS-HOLSTER — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Weapon holster system manages holstering weapons. The system handles holstering a weapon, quick weapon swap, and holster animation play.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Weapons. Animations.
- **Storage**: In-memory weapon state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Weapon subsystem.
- **Performance Goals**: Swap within one hundred milliseconds.
- **Constraints**: Simple holster at MVP.
- **Scale/Scope**: All weapons can be holstered.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/weapons/holster/
├── holster.ts            # Holstering (new)
├── swap.ts               # Quick swap (new)
├── anim.ts               # Holster animation (new)
├── display.ts            # Holstered display (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Holster must compile. Swapping must be fast.

## Production caller chain

Entry: `src/game/weapons/holster/holster.ts`. Used by weapons.

## Cross-repo seams

None.
