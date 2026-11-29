# GAME-TUTORIAL-CORE — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Tutorial system manages onboarding. The system handles tutorial steps, step progression, tutorial skip, and tutorial completion tracking.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: World system. UI system.
- **Storage**: In-memory tutorial state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Tutorial subsystem.
- **Performance Goals**: Tutorial step transition within one second.
- **Constraints**: Simple tutorial at MVP. No interactive tutorial prompts.
- **Scale/Scope**: Up to twenty tutorial steps.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/tutorial/core/
├── start.ts              # Tutorial start (new)
├── show.ts               # Tutorial step (new)
├── advance.ts            # Tutorial advance (new)
├── skip.ts               # Tutorial skip (new)
├── complete.ts           # Tutorial complete (new)
├── track.ts              # Tutorial tracking (new)
├── repeat.ts             # Tutorial repeat (new)
├── action.ts             # Action trigger (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Tutorial must compile. Steps must advance correctly.

## Production caller chain

Entry: `src/game/tutorial/core/start.ts`. Tutorial system used by onboarding.

## Cross-repo seams

None.
