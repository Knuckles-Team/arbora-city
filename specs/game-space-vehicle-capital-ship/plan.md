# GAME-SPACE-VEHICLE-CAPITAL-SHIP — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

capital-ship: 1000-10000 tons, High speed, 100-500 cargo, 100-500 crew — Flagship, fleet command.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: None.
- **Storage**: In-memory.
- **Testing**: Vitest.
- **Target Platform**: Web browser.
- **Project Type**: Game subsystem.
- **Performance Goals**: One frame.
- **Constraints**: No deps at MVP.
- **Scale/Scope**: Capital Ship Class

## Project Structure

```
src/space/vehicles/capital-ship/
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

Entry: src/space/vehicles/capital-ship/index.ts.

## Cross-repo seams

None.
