# GAME-MILESTONES — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Milestone system tracks long-term player objectives. The system includes daily challenges, weekly challenges, seasonal events, and seasonal rewards.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Progression system.
- **Storage**: Cloud-stored milestone data.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Milestone subsystem.
- **Performance Goals**: Milestone update within one second.
- **Constraints**: No server-sent challenges at MVP. Client-side challenge definitions only.
- **Scale/Scope**: Up to thirty active challenges at a time.


## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/milestones/
├── daily.ts              # Daily challenges (new)
├── progress.ts           # Challenge progress (new)
├── complete.ts           # Challenge completion (new)
├── reward.ts             # Reward claiming (new)
├── seasonal.ts           # Seasonal challenges (new)
├── reset.ts              # Daily reset (new)
├── display.ts            # Challenge display (new)
├── history.ts            # Challenge history (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Milestones must compile. Daily reset must be deterministic.

## Production caller chain

Entry: `src/milestones/daily.ts`. Called from game engine.

## Cross-repo seams

None.
