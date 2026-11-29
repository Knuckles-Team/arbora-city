# GAME-VEHICLE-ENGINE — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Engine system manages vehicle engine health. The system handles engine damage tracking, engine power reduction on damage, and complete engine failure.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Vehicle damage. Vehicle fuel.
- **Storage**: In-memory vehicle state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Vehicle subsystem.
- **Performance Goals**: Engine update within one frame.
- **Constraints**: Simple engine at MVP. No part-by-part damage.
- **Scale/Scope**: All vehicles have an engine.

## Project Structure

```
src/vehicle/engine/
├── health.ts             # Engine health (new)
├── power.ts              # Power reduction (new)
├── fail.ts               # Engine failure (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Engine must compile. Power reduction must be smooth.

## Production caller chain

Entry: `src/vehicle/engine/health.ts`. Used by damage.

## Cross-repo seams

None.
