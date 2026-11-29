# GAME-BUILDING-CORE — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Core building system manages piece placement and grid validation.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: None.
- **Storage**: In-memory.
- **Testing**: Vitest.
- **Target Platform**: Web browser.
- **Project Type**: Game subsystem.
- **Performance Goals**: One frame.
- **Constraints**: No deps at MVP.
- **Scale/Scope**: Building Core

## Project Structure

```
src/building/<subdir>/
├── index.ts
└── ...
```

## Complexity Tracking

Low — basic piece placement.

## Build contract

All building pieces must compile.

## Production caller chain

Entry: src/building/core/index.ts.

## Cross-repo seams

None.
