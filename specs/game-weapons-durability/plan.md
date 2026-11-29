# GAME-WEAPONS-DURABILITY — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Durability system manages weapon wear and tear. The system handles durability tracking, durability decrease per shot/action, durability display on HUD, and durability warnings.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Weapons. HUD system.
- **Storage**: In-memory weapon state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Weapon subsystem.
- **Performance Goals**: Update within one frame.
- **Constraints**: Simple durability at MVP. No complex wear patterns.
- **Scale/Scope**: All weapons have durability.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/weapons/durability/
├── track.ts              # Durability tracking (new)
├── decrease.ts           # Durability decrease (new)
├── display.ts            # Durability display (new)
├── warn.ts               # Low durability warning (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Durability must compile. Tracking must be accurate.

## Production caller chain

Entry: `src/game/weapons/durability/track.ts`. Used by weapons.

## Cross-repo seams

None.
