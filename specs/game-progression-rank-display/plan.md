# GAME-PROGRESSION-RANK-DISPLAY — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Rank display system manages player rank visualization. The system handles rank badge rendering, rank progress bar display, and rank name display on scoreboard.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Progression. HUD system. Scoreboard.
- **Storage**: In-memory progression state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Progression subsystem.
- **Performance Goals**: Render within one frame.
- **Constraints**: Simple display at MVP.
- **Scale/Scope**: One rank display per player.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/progression/rank-display/
├── badge.ts              # Rank badge (new)
├── progress.ts           # Rank progress (new)
├── name.ts               # Rank name (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Rank display must compile. Rendering must be smooth.

## Production caller chain

Entry: `src/game/progression/rank-display/badge.ts`. Used by rank tiers.

## Cross-repo seams

None.
