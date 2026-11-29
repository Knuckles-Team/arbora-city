# GAME-PLAYER-STATS-COMBAT — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Combat stats system manages player combat statistics. The system handles kill count, death count, K/D ratio, accuracy, headshots, and damage dealt.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Player stats. Combat system.
- **Storage**: Cloud-stored stats data.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Player subsystem.
- **Performance Goals**: Stat update within one second.
- **Constraints**: Simple stats at MVP. No per-session stats.
- **Scale/Scope**: All combat stats tracked.


## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/player-stats/combat/
├── kills.ts              # Kills (new)
├── deaths.ts             # Deaths (new)
├── ratio.ts              # Ratio (new)
├── accuracy.ts           # Accuracy (new)
├── headshots.ts          # Headshots (new)
├── damage.ts             # Damage (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Stats must compile. Calculations must be accurate.

## Production caller chain

Entry: `src/player-stats/combat/kills.ts`. Used by player stats.

## Cross-repo seams

None.
