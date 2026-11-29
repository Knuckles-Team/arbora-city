# GAME-PROGRESSION-XP-REQ — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

XP requirements system manages XP needed per level. The system handles XP requirement definition per level, XP scaling curve, and XP bonus multiplier application.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Progression. Economy rewards.
- **Storage**: In-memory progression state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Progression subsystem.
- **Performance Goals**: Calculation within one hundred milliseconds.
- **Constraints**: Simple scaling at MVP.
- **Scale/Scope**: One XP requirement set.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/progression/xp-req/
├── define.ts             # XP definition (new)
├── scale.ts              # XP scaling (new)
├── multiplier.ts         # XP multiplier (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

XP requirements must compile. Scaling must be consistent.

## Production caller chain

Entry: `src/game/progression/xp-req/define.ts`. Used by progression.

## Cross-repo seams

None.
