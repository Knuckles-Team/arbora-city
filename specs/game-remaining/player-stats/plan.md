# GAME-PLAYER-STATS — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Player statistics track and display player performance metrics. The system tracks kills, deaths, wins, play time, and various gameplay metrics.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Player profiles.
- **Storage**: Cloud-stored statistics.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Statistics subsystem.
- **Performance Goals**: Statistic updates within one second.
- **Constraints**: No real-time analytics at MVP. Batch updates only.
- **Scale/Scope**: Up to one million player stat records.


## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/stats/
├── record.ts             # Stat recording (new)
├── query.ts              # Stat query (new)
├── calculate.ts          # Stat calculations (new)
├── breakdown.ts          # Stat breakdown (new)
├── playtime.ts           # Play time tracking (new)
├── rank.ts               # Stat ranking (new)
├── summary.ts            # Career summary (new)
├── reset.ts              # Stat reset (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Statistics must compile. Calculations must be accurate.

## Production caller chain

Entry: `src/stats/record.ts`. Called from game engine after matches.

## Cross-repo seams

None.
