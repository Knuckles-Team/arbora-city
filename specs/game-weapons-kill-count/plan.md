# GAME-WEAPONS-KILL-COUNT — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Kill count system tracks kills per weapon. The system handles kill counting per weapon, kill statistics storage, and kill display on HUD.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Weapons. HUD system. Player stats.
- **Storage**: In-memory weapon state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Weapon subsystem.
- **Performance Goals**: Count within one hundred milliseconds.
- **Constraints**: Simple counter at MVP.
- **Scale/Scope**: All weapons track kills.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/weapons/kill-count/
├── count.ts            # Kill counting (new)
├── store.ts            # Stats storage (new)
├── display.ts          # Kill display (new)
└── index.ts            # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Kill count must compile. Stats must be accurate.

## Production caller chain

Entry: `src/game/weapons/kill-count/count.ts`. Used by weapons.

## Cross-repo seams

None.
