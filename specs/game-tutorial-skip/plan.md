# GAME-TUTORIAL-SKIP — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Tutorial skip system manages skipping and restarting tutorials. The system handles skip option display, skip persistence across sessions, and tutorial restart.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Tutorial system.
- **Storage**: In-memory tutorial state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Tutorial subsystem.
- **Performance Goals**: Skip within one second.
- **Constraints**: Simple skip at MVP.
- **Scale/Scope**: One skip state per player.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/tutorial/skip/
├── display.ts            # Skip display (new)
├── persist.ts            # Skip persistence (new)
├── restart.ts            # Tutorial restart (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Tutorial skip must compile. Persistence must work.

## Production caller chain

Entry: `src/game/tutorial/skip/display.ts`. Used by tutorial.

## Cross-repo seams

None.
