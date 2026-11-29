# GAME-BUILDING-PIECES-FLOOR — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Floor panel system defines all floor piece types.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: None.
- **Storage**: In-memory.
- **Testing**: Vitest.
- **Target Platform**: Web browser.
- **Project Type**: Game subsystem.
- **Performance Goals**: One frame.
- **Constraints**: No deps at MVP.
- **Scale/Scope**: Floor Panels

## Project Structure

```
src/building/<subdir>/
├── index.ts
└── ...
```

## Complexity Tracking

Medium.

## Build contract

Compiles.

## Production caller chain

Entry: src/building/building-pieces-floor/index.ts.

## Cross-repo seams

None.
