# GAME-MODES-RACE — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Race mode implements racing gameplay. The system handles checkpoints, lap timing, vehicle restrictions, and race results.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Multiplayer sessions. Vehicle system.
- **Storage**: In-memory mode state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Game mode.
- **Performance Goals**: Mode operations within one hundred milliseconds.
- **Constraints**: Simple checkpoint system at MVP. No complex tracks.
- **Scale/Scope**: Up to sixteen players per race.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/modes/race/
├── start.ts              # Race start (new)
├── checkpoints.ts        # Checkpoints (new)
├── lap.ts                # Lap timing (new)
├── lap-complete.ts       # Lap completion (new)
├── position.ts           # Position display (new)
├── end.ts                # Race end (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Race must compile. Timing must be accurate.

## Production caller chain

Entry: `src/game/modes/race/start.ts`. Used by multiplayer sessions.

## Cross-repo seams

None.
