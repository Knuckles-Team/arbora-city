# GAME-GOLDILOCKS-CALC — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Goldilocks zone calculation determines habitable orbit range from star.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: None.
- **Storage**: In-memory.
- **Testing**: Vitest.
- **Target Platform**: Web browser.
- **Project Type**: Game subsystem.
- **Performance Goals**: One frame.
- **Constraints**: No deps at MVP.
- **Scale/Scope**: Goldilocks Calculation

## Project Structure

```
src/planet/goldilocks-calc/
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

Entry: src/planet/goldilocks-calc/index.ts.

## Cross-repo seams

None.
