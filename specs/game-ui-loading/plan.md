# GAME-UI-LOADING — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Loading screen system manages the loading UI. The system handles loading screen display, progress bar, loading tips, and loading transitions.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: UI system.
- **Storage**: In-memory UI state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: UI subsystem.
- **Performance Goals**: Screen transition within one second.
- **Constraints**: Simple loading at MVP. No animated loading.
- **Scale/Scope**: One loading screen.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/ui/loading/
├── show.ts               # Showing (new)
├── progress.ts           # Progress (new)
├── tip.ts                # Tip display (new)
├── transition.ts         # Transition (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Loading must compile. Progress must be accurate.

## Production caller chain

Entry: `src/game/ui/loading/show.ts`. Used by UI system.

## Cross-repo seams

None.
