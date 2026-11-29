# GAME-AI-MISSION-PLAY — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

AI mission system manages AI participation in missions. The system handles mission objective tracking, objective completion, and mission AI behavior.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: AI play core. Mission system.
- **Storage**: In-memory AI state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: AI subsystem.
- **Performance Goals**: Mission update within one second.
- **Constraints**: Simple mission at MVP. No complex objective handling.
- **Scale/Scope**: All AI players can participate.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/ai/mission/
├── assign.ts             # Assignment (new)
├── track.ts              # Tracking (new)
├── complete.ts           # Objective completion (new)
├── navigate.ts           # Navigation (new)
├── mission.ts            # Mission completion (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Mission must compile. Tracking must work.

## Production caller chain

Entry: `src/game/ai/mission/assign.ts`. Used by AI play.

## Cross-repo seams

None.
