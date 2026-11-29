# GAME-SPACE-VEHICLE-FREIGHTER — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

freighter: 20-200 tons, Medium speed, 50-500 cargo, 4-10 crew — Bulk transport, supply runs.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: None.
- **Storage**: In-memory.
- **Testing**: Vitest.
- **Target Platform**: Web browser.
- **Project Type**: Game subsystem.
- **Performance Goals**: One frame.
- **Constraints**: No deps at MVP.
- **Scale/Scope**: Freighter Class

## Project Structure

```
src/space/vehicles/freighter/
├── define.ts
├── mass.ts
├── speed.ts
├── cargo.ts
├── crew.ts
└── index.ts
```

## Complexity Tracking

Medium.

## Build contract

Compiles.

## Production caller chain

Entry: src/space/vehicles/freighter/index.ts.

## Cross-repo seams

None.
