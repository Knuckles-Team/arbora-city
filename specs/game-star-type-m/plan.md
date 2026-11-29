# GAME-STAR-TYPE-M — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

M-type star: Red dwarf, 2400-3700K, Extremely long lifespan.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: None.
- **Storage**: In-memory.
- **Testing**: Vitest.
- **Target Platform**: Web browser.
- **Project Type**: Game subsystem.
- **Performance Goals**: One frame.
- **Constraints**: No deps at MVP.
- **Scale/Scope**: M Star

## Project Structure

```
src/space/star/types/M/
├── define.ts
├── temperature.ts
├── radiation.ts
├── luminosity.ts
└── index.ts
```

## Complexity Tracking

Medium.

## Build contract

Compiles.

## Production caller chain

Entry: src/space/star/types/M/index.ts.

## Cross-repo seams

None.
