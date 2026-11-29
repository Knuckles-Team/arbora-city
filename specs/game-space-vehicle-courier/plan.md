# GAME-SPACE-VEHICLE-COURIER — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

courier: 5-20 tons, Medium speed, 20-50 cargo, 2-4 crew — Small cargo, trade runs.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: None.
- **Storage**: In-memory.
- **Testing**: Vitest.
- **Target Platform**: Web browser.
- **Project Type**: Game subsystem.
- **Performance Goals**: One frame.
- **Constraints**: No deps at MVP.
- **Scale/Scope**: Courier Class

## Project Structure

```
src/space/vehicles/courier/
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

Entry: src/space/vehicles/courier/index.ts.

## Cross-repo seams

None.
