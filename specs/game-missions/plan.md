# GAME-MISSIONS — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Mission system manages game missions. The system handles mission creation, objective tracking, mission progression, and mission rewards.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Core mechanics. Game mechanics wanted levels.
- **Storage**: In-memory mission state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Mission subsystem.
- **Performance Goals**: Mission update within one second.
- **Constraints**: No dynamic mission generation at MVP. Static mission definitions only.
- **Scale/Scope**: Up to one hundred missions.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/missions/
├── create.ts             # Mission creation (new)
├── accept.ts             # Mission acceptance (new)
├── track.ts              # Objective tracking (new)
├── complete.ts           # Mission completion (new)
├── reward.ts             # Mission rewards (new)
├── status.ts             # Mission status (new)
├── fail.ts               # Mission failure (new)
├── list.ts               # Mission listing (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Missions must compile. Objectives must be checkable.

## Production caller chain

Entry: `src/game/missions/create.ts`. Called from mission UI.

## Cross-repo seams

None.
