# GAME-UI-VICTORY — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Victory screen system manages end-of-match UI. The system handles victory screen display, match results, statistics display, and replay options.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: UI system. Multiplayer sessions.
- **Storage**: In-memory UI state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: UI subsystem.
- **Performance Goals**: Screen transition within one second.
- **Constraints**: Simple screen at MVP.
- **Scale/Scope**: One victory screen.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/ui/victory/
├── show.ts               # Showing (new)
├── results.ts            # Match results (new)
├── player-stats.ts       # Player stats (new)
├── replay.ts             # Replay option (new)
├── continue.ts           # Continue option (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Victory screen must compile. Options must work.

## Production caller chain

Entry: `src/game/ui/victory/show.ts`. Used by UI system.

## Cross-repo seams

None.
