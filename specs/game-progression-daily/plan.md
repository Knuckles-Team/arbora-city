# GAME-PROGRESSION-DAILY — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Daily progression system manages daily content. The system handles daily challenge generation, daily login rewards, and daily reset timing.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Progression. Economy rewards.
- **Storage**: Cloud-stored daily data.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web server.
- **Project Type**: Progression subsystem.
- **Performance Goals**: Challenge generation within one second.
- **Constraints**: Simple daily at MVP. No complex challenge types.
- **Scale/Scope**: All players have daily challenges.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/progression/daily/
├── generate.ts           # Generation (new)
├── track.ts              # Tracking (new)
├── complete.ts           # Completion (new)
├── login.ts              # Login reward (new)
├── reset.ts              # Reset (new)
├── hud.ts                # HUD display (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Daily must compile. Challenges must be fresh.

## Production caller chain

Entry: `src/game/progression/daily/generate.ts`. Used by progression.

## Cross-repo seams

None.
