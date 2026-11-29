# GAME-PLAYER-HEALTH-REGEN — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Health regeneration system manages healing over time. The system handles health regen rate, health regen activation conditions, health regen pause conditions, and health regen display.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Mechanics. HUD health system.
- **Storage**: In-memory player state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Mechanics subsystem.
- **Performance Goals**: Regen update within one second.
- **Constraints**: Simple regen at MVP. No item-based healing.
- **Scale/Scope**: One health regen per player.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/player/health-regen/
├── rate.ts               # Regen rate (new)
├── start.ts              # Starting (new)
├── pause.ts              # Pausing (new)
├── increase.ts           # Rate increase (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Health regen must compile. Rate must be accurate.

## Production caller chain

Entry: `src/game/player/health-regen/rate.ts`. Used by mechanics.

## Cross-repo seams

None.
