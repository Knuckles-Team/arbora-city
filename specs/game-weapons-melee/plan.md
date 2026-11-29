# GAME-WEAPONS-MELEE — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Melee system manages all melee weapons. The system handles melee types, melee combat animations, melee hit detection, and melee combos.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: FPS shooting. Damage system. Weapon animations.
- **Storage**: In-memory weapon data.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Weapon subsystem.
- **Performance Goals**: Melee hit detection within one hundred milliseconds.
- **Constraints**: Simple melee at MVP. No complex combo chains.
- **Scale/Scope**: Up to ten melee weapon types.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/weapons/melee/
├── define.ts             # Melee definition (new)
├── switch.ts             # Melee switch (new)
├── swing.ts              # Melee swing (new)
├── hit.ts                # Melee hit detection (new)
├── damage.ts             # Melee damage (new)
├── combo.ts              # Melee combo (new)
├── power.ts              # Power attack (new)
├── stagger.ts            # Melee stagger (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Melee must compile. Hit detection must be accurate.

## Production caller chain

Entry: `src/game/weapons/melee/define.ts`. Used by FPS shooting.

## Cross-repo seams

None.
