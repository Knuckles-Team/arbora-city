# GAME-WEAPONS-SWING — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Swing system manages melee weapon attacks. The system handles swing animation play, swing hit detection, and swing damage area definition.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Weapons melee. Physics collisions.
- **Storage**: In-memory weapon state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Weapon subsystem.
- **Performance Goals**: Swing within one hundred milliseconds.
- **Constraints**: Simple swing at MVP. No complex combo system.
- **Scale/Scope**: All melee weapons swing.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/weapons/swing/
├── anim.ts               # Swing animation (new)
├── hit.ts                # Hit detection (new)
├── area.ts               # Damage area (new)
├── damage.ts             # Swing damage (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Swing must compile. Detection must work.

## Production caller chain

Entry: `src/game/weapons/swing/anim.ts`. Used by melee weapons.

## Cross-repo seams

None.
