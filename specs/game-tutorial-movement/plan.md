# GAME-TUTORIAL-MOVEMENT — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Tutorial system for core movement. The system handles WASD movement tutorial, camera controls tutorial, jump and sprint tutorials, and interaction tutorial.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Tutorial core. FPS controls.
- **Storage**: In-memory tutorial state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Tutorial subsystem.
- **Performance Goals**: Tutorial feedback within one second.
- **Constraints**: Simple step-by-step at MVP.
- **Scale/Scope**: Up to eight movement tutorial steps.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/tutorial/movement/
├── wasd.ts               # WASD tutorial (new)
├── mouse.ts              # Mouse tutorial (new)
├── sprint.ts             # Sprint tutorial (new)
├── jump-tut.ts           # Jump tutorial (new)
├── crouch.ts             # Crouch tutorial (new)
├── interact.ts           # Interact tutorial (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Tutorial must compile. Feedback must be clear.

## Production caller chain

Entry: `src/game/tutorial/movement/wasd.ts`. Movement tutorial used by onboarding.

## Cross-repo seams

None.
