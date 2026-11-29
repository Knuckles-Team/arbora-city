# GAME-SPACE-VEHICLE-WARSHIP — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

warship: 50-500 tons, High speed, 10-50 cargo, 5-20 crew — Combat, fleet escort.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: None.
- **Storage**: In-memory.
- **Testing**: Vitest.
- **Target Platform**: Web browser.
- **Project Type**: Game subsystem.
- **Performance Goals**: One frame.
- **Constraints**: No deps at MVP.
- **Scale/Scope**: Warship Class

## Project Structure

```
src/space/vehicles/warship/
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

Entry: src/space/vehicles/warship/index.ts.

## Cross-repo seams

None.
