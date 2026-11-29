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

## Project Structure

```
src/tutorial/flow/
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

Entry: `src/tutorial/flow/define.ts`. Used by tutorial.

## Cross-repo seams

None.
