# GAME-TUTORIAL-FLOW — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Tutorial flow system manages the tutorial sequence. The system handles tutorial step definition, step progression on completion, and tutorial branching based on player choices.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Tutorial system.
- **Storage**: In-memory tutorial state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Tutorial subsystem.
- **Performance Goals**: Transition within one second.
- **Constraints**: Simple tutorial at MVP.
- **Scale/Scope**: One tutorial flow per player.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/tutorial/flow/
├── define.ts             # Step definition (new)
├── progress.ts           # Step progression (new)
├── branch.ts             # Tutorial branching (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Tutorial flow must compile. Progression must work.

## Production caller chain

Entry: `src/game/tutorial/flow/define.ts`. Used by tutorial.

## Cross-repo seams

None.
