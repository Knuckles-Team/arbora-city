# GAME-UI-DEATH — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Death screen system manages the death UI. The system handles death screen display, death stats, respawn options, and continue options.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: UI system. Save/load system.
- **Storage**: In-memory UI state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: UI subsystem.
- **Performance Goals**: Screen transition within one second.
- **Constraints**: Simple screen at MVP.
- **Scale/Scope**: One death screen.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/ui/death/
├── show.ts               # Showing (new)
├── stats.ts              # Death stats (new)
├── respawn.ts            # Respawn option (new)
├── checkpoint.ts         # Checkpoint option (new)
├── quit.ts               # Quit option (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Death screen must compile. Options must work.

## Production caller chain

Entry: `src/game/ui/death/show.ts`. Used by UI system.

## Cross-repo seams

None.
