# GAME-SPACE-VEHICLE-CORE — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Core spacecraft system defines vehicle classes and stats.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: None.
- **Storage**: In-memory.
- **Testing**: Vitest.
- **Target Platform**: Web browser.
- **Project Type**: Game subsystem.
- **Performance Goals**: One frame.
- **Constraints**: No deps at MVP.
- **Scale/Scope**: Space Vehicle Core

## Project Structure

```
src/space/vehicles/core/
├── define.ts
├── stats.ts
├── management.ts
└── index.ts
```

## Complexity Tracking

Medium.

## Build contract

Compiles.

## Production caller chain

Entry: src/space/space/vehicle/core/index.ts.

## Cross-repo seams

None.
