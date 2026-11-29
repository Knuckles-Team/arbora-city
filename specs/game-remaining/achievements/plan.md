# GAME-ACHIEVEMENTS — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Achievement system tracks and displays player achievements. The system handles achievement unlock detection, display, and rewards.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Progression system.
- **Storage**: Cloud-stored achievement data.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Achievement subsystem.
- **Performance Goals**: Achievement check within one second.
- **Constraints**: No achievement events at MVP. Static achievement definitions only.
- **Scale/Scope**: Up to one hundred achievements per game.


## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/achievements/
├── define.ts             # Achievement definition (new)
├── check.ts              # Achievement check (new)
├── unlock.ts             # Achievement unlock (new)
├── display.ts            # Achievement display (new)
├── progress.ts           # Progress tracking (new)
├── reward.ts             # Reward granting (new)
├── notify.ts             # Notifications (new)
├── filter.ts             # Achievement filtering (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Achievements must compile. Unlock conditions must be deterministic.

## Production caller chain

Entry: `src/achievements/define.ts`. Called from game engine.

## Cross-repo seams

None.
