# GAME-SPACE-EVA — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

EVA suit system provides spacewalking capabilities.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: None.
- **Storage**: In-memory.
- **Testing**: Vitest.
- **Target Platform**: Web browser.
- **Project Type**: Game subsystem.
- **Performance Goals**: One frame.
- **Constraints**: No deps at MVP.
- **Scale/Scope**: EVA Suit

## Project Structure

```
src/space/eva/
├── mobility.ts
├── life-support.ts
├── jetpack.ts
├── oxygen.ts
└── index.ts
```

## Complexity Tracking

Medium.

## Build contract

Compiles.

## Production caller chain

Entry: src/space/space/eva/index.ts.

## Cross-repo seams

None.
