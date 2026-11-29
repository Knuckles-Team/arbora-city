# GAME-SPACE-VEHICLE-COLONY-SHIP — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

colony-ship: 500-5000 tons, Medium speed, 1000+ cargo, 50-200 crew — Planetary colonization, migration.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: None.
- **Storage**: In-memory.
- **Testing**: Vitest.
- **Target Platform**: Web browser.
- **Project Type**: Game subsystem.
- **Performance Goals**: One frame.
- **Constraints**: No deps at MVP.
- **Scale/Scope**: Colony Ship Class

## Project Structure

```
src/space/vehicles/colony-ship/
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

Entry: src/space/vehicles/colony-ship/index.ts.

## Cross-repo seams

None.
