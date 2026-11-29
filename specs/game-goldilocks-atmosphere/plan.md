# GAME-GOLDILOCKS-ATMOSPHERE — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Atmosphere assessment checks composition and pressure.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: None.
- **Storage**: In-memory.
- **Testing**: Vitest.
- **Target Platform**: Web browser.
- **Project Type**: Game subsystem.
- **Performance Goals**: One frame.
- **Constraints**: No deps at MVP.
- **Scale/Scope**: Atmosphere Assessment

## Project Structure

```
src/planet/goldilocks-atmosphere/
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

Entry: src/planet/goldilocks-atmosphere/index.ts.

## Cross-repo seams

None.
