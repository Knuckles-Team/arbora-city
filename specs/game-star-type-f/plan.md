# GAME-STAR-TYPE-F — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

F-type star: Yellow-white, 6000-7500K, Long lifespan.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: None.
- **Storage**: In-memory.
- **Testing**: Vitest.
- **Target Platform**: Web browser.
- **Project Type**: Game subsystem.
- **Performance Goals**: One frame.
- **Constraints**: No deps at MVP.
- **Scale/Scope**: F Star

## Project Structure

```
src/space/star/types/F/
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

Entry: src/space/star/types/F/index.ts.

## Cross-repo seams

None.
