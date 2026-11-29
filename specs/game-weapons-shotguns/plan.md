# GAME-WEAPONS-SHOTGUNS — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Shotgun system manages all shotgun-type weapons. The system handles shotgun pellet count, spread, damage falloff, pump/burst fire, and attachments.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Player inventory. FPS shooting.
- **Storage**: In-memory weapon definitions.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Weapon subsystem.
- **Performance Goals**: Shotgun fire response within one hundred milliseconds.
- **Constraints**: Pellet-based ballistics model.
- **Scale/Scope**: Up to ten shotgun types.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/weapons/shotguns/
├── define.ts             # Shotgun definition (new)
├── switch.ts             # Shotgun switch (new)
├── fire.ts               # Shotgun fire (new)
├── reload.ts             # Shotgun reload (new)
├── attachments.ts        # Shotgun attachments (new)
├── pump.ts               # Shotgun pumping (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Shotguns must compile. Pellet ballistics must be deterministic.

## Production caller chain

Entry: `src/game/weapons/shotguns/define.ts`. Weapon definitions used by FPS shooting.

## Cross-repo seams

None.
