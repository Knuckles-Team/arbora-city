# GAME-VEHICLES-HELI — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Helicopter system manages all helicopter-type vehicles. The system handles helicopter types, flight physics, controls, and mounted weapons.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: MCP vehicle. Physics engine. Weapon systems.
- **Storage**: In-memory vehicle data.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Vehicle subsystem.
- **Performance Goals**: Helicopter response within one hundred milliseconds.
- **Constraints**: Simple flight model at MVP. No full helicopter simulation.
- **Scale/Scope**: Up to five helicopter types.

## Project Structure

```
src/vehicles/helicopters/
├── define.ts             # Heli definition (new)
├── enter.ts              # Heli entry (new)
├── takeoff.ts            # Heli takeoff (new)
├── land.ts               # Heli landing (new)
├── rotate.ts             # Heli rotation (new)
├── fire.ts               # Heli weapons (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Helicopters must compile. Flight must be controllable.

## Production caller chain

Entry: `src/vehicles/helicopters/define.ts`. Used by vehicle system.

## Cross-repo seams

None.
