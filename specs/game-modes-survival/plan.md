# GAME-MODES-SURVIVAL — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Survival mode implements wave-based survival gameplay. The system handles wave generation, enemy spawning, difficulty scaling, and survival scoring.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Multiplayer sessions. Combat. NPC spawning.
- **Storage**: In-memory mode state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Game mode.
- **Performance Goals**: Mode operations within one hundred milliseconds.
- **Constraints**: Simple wave system at MVP. No complex enemy types.
- **Scale/Scope**: Up to thirty-two players per survival session.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/modes/survival/
├── start.ts              # Mode start (new)
├── wave.ts               # Wave spawning (new)
├── difficulty.ts         # Difficulty increase (new)
├── kills.ts              # Wave kill tracking (new)
├── complete.ts           # Wave completion (new)
├── eliminate.ts          # Elimination (new)
├── end.ts                # Run end (new)
├── stats.ts              # Survival stats (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Survival must compile. Wave system must work.

## Production caller chain

Entry: `src/game/modes/survival/start.ts`. Survival mode used by multiplayer sessions.

## Cross-repo seams

None.
