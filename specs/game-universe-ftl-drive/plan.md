# GAME-UNIVERSE-FTL-DRIVE — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

FTL drives enable ship-based interstellar travel.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: None.
- **Storage**: In-memory.
- **Testing**: Vitest.
- **Target Platform**: Web browser.
- **Project Type**: Game subsystem.
- **Performance Goals**: One frame.
- **Constraints**: No deps at MVP.
- **Scale/Scope**: FTL Drive

## Project Structure

```
src/universe/universe-ftl-drive/
├── core.ts
├── validate.ts
└── index.ts
```

## Complexity Tracking

Medium.

## Build contract

Compiles.

## Production caller chain

Entry: src/universe/universe-ftl-drive/index.ts.

## Cross-repo seams

None.
