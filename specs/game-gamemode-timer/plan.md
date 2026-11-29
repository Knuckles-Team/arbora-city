# GAME-GAMEMODE-TIMER — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Match timer system manages game timing. The system handles match timer start, timer display on HUD, timer countdown events, and time-based match results.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Mechanics. HUD system. Game modes.
- **Storage**: In-memory session state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Mechanics subsystem.
- **Performance Goals**: Timer update within one second.
- **Constraints**: Simple timer at MVP.
- **Scale/Scope**: One match timer per match.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/gamemode/timer/
├── start.ts              # Timer start (new)
├── display.ts            # Timer display (new)
├── event.ts              # Time-based event (new)
├── end.ts                # Match end (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Timer must compile. Display must be accurate.

## Production caller chain

Entry: `src/game/gamemode/timer/start.ts`. Used by mechanics.

## Cross-repo seams

None.
