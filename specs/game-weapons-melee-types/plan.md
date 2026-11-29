# GAME-WEAPONS-MELEE-TYPES — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Melee types system manages melee weapon variety. The system handles knife types, bat types, and other melee weapon definitions.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Melee weapons.
- **Storage**: In-memory melee data.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Weapon subsystem.
- **Performance Goals**: Melee response within one hundred milliseconds.
- **Constraints**: Simple types at MVP.
- **Scale/Scope**: Up to ten melee weapon types.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/weapons/melee/types/
├── knife.ts              # Knife (new)
├── bat.ts                # Bat (new)
├── pipe.ts               # Pipe (new)
├── fist.ts               # Fists (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Types must compile. Definitions must be correct.

## Production caller chain

Entry: `src/game/weapons/melee/types/knife.ts`. Used by melee weapons.

## Cross-repo seams

None.
