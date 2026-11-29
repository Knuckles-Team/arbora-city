# GAME-WEAPONS-BREAKAGE — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Breakage system handles weapon destruction when durability reaches zero. The system handles breakage trigger, weapon replacement, and weapon repair at a workbench.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Weapons. Weapon durability. Economy shops.
- **Storage**: In-memory weapon state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Weapon subsystem.
- **Performance Goals**: Breakage within one second.
- **Constraints**: Simple breakage at MVP. No repair cost scaling.
- **Scale/Scope**: All weapons can break.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/weapons/breakage/
├── trigger.ts            # Breakage trigger (new)
├── replace.ts            # Replacement (new)
├── repair.ts             # Repair (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Breakage must compile. Replacement must work.

## Production caller chain

Entry: `src/game/weapons/breakage/trigger.ts`. Used by durability.

## Cross-repo seams

None.
