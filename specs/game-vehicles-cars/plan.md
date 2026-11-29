# GAME-VEHICLES-CARS — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Car system manages all car-type vehicles. The system handles car types, car physics, car handling, and car customization.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: MCP vehicle. Physics engine.
- **Storage**: In-memory vehicle data.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Vehicle subsystem.
- **Performance Goals**: Car response within one hundred milliseconds.
- **Constraints**: Simple car physics at MVP. No full vehicle dynamics.
- **Scale/Scope**: Up to twenty car types.

## Project Structure

```
src/vehicles/cars/
├── define.ts             # Car definition (new)
├── enter.ts              # Car entry (new)
├── drive.ts              # Car driving (new)
├── steer.ts              # Car steering (new)
├── collision.ts          # Car collision (new)
├── crash.ts              # Car crash (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Cars must compile. Physics must feel right.

## Production caller chain

Entry: `src/vehicles/cars/define.ts`. Used by vehicle system.

## Cross-repo seams

None.
