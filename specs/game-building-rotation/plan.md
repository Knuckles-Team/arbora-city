# GAME-BUILDING-ROTATION — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Rotation system handles piece transformations.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: None.
- **Storage**: In-memory.
- **Testing**: Vitest.
- **Target Platform**: Web browser.
- **Project Type**: Game subsystem.
- **Performance Goals**: One frame.
- **Constraints**: No deps at MVP.
- **Scale/Scope**: Transform Tools

## Project Structure

```
src/building/<subdir>/
├── index.ts
└── ...
```

## Complexity Tracking

Low.

## Build contract

Compiles.

## Production caller chain

Entry: src/building/rotation/index.ts.

## Cross-repo seams

None.
