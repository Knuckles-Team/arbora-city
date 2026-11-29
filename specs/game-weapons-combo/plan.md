# GAME-WEAPONS-COMBO — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Combo system tracks consecutive hits within a time window. The system handles combo counter, combo window management, and combo bonus damage.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Weapons. HUD.
- **Storage**: In-memory weapon state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Weapon subsystem.
- **Performance Goals**: Update within one frame.
- **Constraints**: Simple combo at MVP.
- **Scale/Scope**: All weapons can build combo.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/weapons/combo/
├── start.ts            # Combo start (new)
├── extend.ts           # Combo extension (new)
├── bonus.ts            # Combo bonus (new)
├── reset.ts            # Combo reset (new)
└── index.ts            # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Combo must compile. Counting must work.

## Production caller chain

Entry: `src/game/weapons/combo/start.ts`. Used by weapons.

## Cross-repo seams

None.
