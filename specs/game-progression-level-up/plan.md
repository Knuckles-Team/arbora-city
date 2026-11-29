# GAME-PROGRESSION-LEVELUP — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Level-up system manages level-up rewards. The system handles level-up reward calculation, level-up bonus assignment, level-up effect triggering, and level-up requirements.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Progression. Economy rewards.
- **Storage**: In-memory progression state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Progression subsystem.
- **Performance Goals**: Level-up process within one second.
- **Constraints**: Simple level-up at MVP. No complex ability trees.
- **Scale/Scope**: Up to one hundred levels.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/progression/levelup/
├── check.ts              # Level check (new)
├── grant.ts              # Reward granting (new)
├── bonus.ts              # Bonus application (new)
├── effect.ts             # Level-up effect (new)
├── requirement.ts        # XP requirement (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Level-up must compile. Rewards must be consistent.

## Production caller chain

Entry: `src/game/progression/levelup/check.ts`. Used by progression.

## Cross-repo seams

None.
