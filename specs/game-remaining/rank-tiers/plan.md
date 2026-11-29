# GAME-RANK-TIERS — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Rank tier system manages ranked progression through tiers and divisions. The system handles rank placement, tier advancement, and rank display.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Progression system. Player statistics.
- **Storage**: Cloud-stored rank data.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Rank subsystem.
- **Performance Goals**: Rank update within one second.
- **Constraints**: No skill-based matchmaking at MVP. Static tier definitions only.
- **Scale/Scope**: Up to ten ranked tiers with four divisions each.


## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/rank/
├── define.ts             # Tier definition (new)
├── place.ts              # Rank placement (new)
├── advance.ts            # Tier advancement (new)
├── decay.ts              # Rank decay (new)
├── display.ts            # Rank display (new)
├── mmr.ts                # MMR calculation (new)
├── progress.ts           # Rank progress (new)
├── reset.ts              # Standings reset (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Rank system must compile. Tier advancement must follow defined rules.

## Production caller chain

Entry: `src/rank/place.ts`. Called from ranked game mode.

## Cross-repo seams

None.
