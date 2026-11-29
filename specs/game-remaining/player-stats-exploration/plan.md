# GAME-PLAYER-STATS-EXPLORATION — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Exploration stats system manages exploration statistics. The system handles distance traveled, areas explored, map coverage, and exploration completion.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Player stats. World system.
- **Storage**: Cloud-stored stats data.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Player subsystem.
- **Performance Goals**: Stat update within one second.
- **Constraints**: Simple stats at MVP. No per-zone stats.
- **Scale/Scope**: All exploration stats tracked.


## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/player-stats/exploration/
├── distance.ts           # Distance (new)
├── areas.ts              # Areas (new)
├── coverage.ts           # Coverage (new)
├── show.ts               # Showing (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Stats must compile. Distance must be accurate.

## Production caller chain

Entry: `src/player-stats/exploration/distance.ts`. Used by player stats.

## Cross-repo seams

None.
