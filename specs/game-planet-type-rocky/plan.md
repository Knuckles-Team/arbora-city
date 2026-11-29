# GAME-PLANET-TYPE-ROCKY — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Rocky planet type: solid surface, mountains, craters.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: None.
- **Storage**: In-memory.
- **Testing**: Vitest.
- **Target Platform**: Web browser.
- **Project Type**: Game subsystem.
- **Performance Goals**: One frame.
- **Constraints**: No deps at MVP.
- **Scale/Scope**: Rocky Type

## Project Structure

```
src/planet/types/<type>/
├── define.ts
├── atmosphere.ts
├── gravity.ts
├── terrain.ts
├── resources.ts
└── index.ts
```

## Complexity Tracking

Medium.

## Build contract

Compiles.

## Production caller chain

Entry: src/planet/types/index.ts.

## Cross-repo seams

None.
