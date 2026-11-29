# GAME-WEAPONS-SHELL — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Shell ejection system manages weapon shell casings. The system handles shell ejection on firing, shell casing physics, shell landing, and shell collection.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Weapon damage. Physics engine.
- **Storage**: In-memory physics state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Weapon subsystem.
- **Performance Goals**: Shell ejection within one hundred milliseconds.
- **Constraints**: Simple shell at MVP. No complex casing ejection angles.
- **Scale/Scope**: All weapons eject shells.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/weapons/shell/
├── eject.ts              # Shell ejection (new)
├── physics.ts            # Shell physics (new)
├── land.ts               # Shell landing (new)
├── pickup.ts             # Shell pickup (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Shell must compile. Physics must work.

## Production caller chain

Entry: `src/game/weapons/shell/eject.ts`. Used by weapon damage.

## Cross-repo seams

None.
