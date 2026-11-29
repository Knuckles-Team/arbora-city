# GAME-WEAPONS-FIREMODE — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Fire mode system manages weapon fire modes. The system handles fire mode definitions (semi, auto, burst), fire mode cycling, and current fire mode display.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Weapons. HUD system.
- **Storage**: In-memory weapon state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Weapon subsystem.
- **Performance Goals**: Mode switch within one hundred milliseconds.
- **Constraints**: Simple fire modes at MVP.
- **Scale/Scope**: All automatic weapons have fire modes.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/weapons/firemode/
├── define.ts             # Fire mode definition (new)
├── cycle.ts              # Mode cycling (new)
├── display.ts            # Mode display (new)
├── restrict.ts           # Mode restriction (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Fire modes must compile. Cycling must work.

## Production caller chain

Entry: `src/game/weapons/firemode/define.ts`. Used by weapons.

## Cross-repo seams

None.
