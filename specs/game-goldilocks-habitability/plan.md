# GAME-GOLDILOCKS-HABITABILITY — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Habitability score measures how suitable a planet is for life.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: None.
- **Storage**: In-memory.
- **Testing**: Vitest.
- **Target Platform**: Web browser.
- **Project Type**: Game subsystem.
- **Performance Goals**: One frame.
- **Constraints**: No deps at MVP.
- **Scale/Scope**: Habitability Score

## Project Structure

```
src/planet/goldilocks-habitability/
├── calc.ts
├── validate.ts
├── store.ts
└── index.ts
```

## Complexity Tracking

Medium.

## Build contract

Compiles.

## Production caller chain

Entry: src/planet/goldilocks-habitability/index.ts.

## Cross-repo seams

None.
