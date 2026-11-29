# GAME-CITY-POWER — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Power system manages the city power grid. The system handles power generation, power distribution, blackouts, power restoration, and power outages.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: City simulation. Lighting system.
- **Storage**: In-memory power state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: City subsystem.
- **Performance Goals**: Power update within one second.
- **Constraints**: Simple grid at MVP. No complex network topology.
- **Scale/Scope**: All city blocks have power connections.

## Project Structure

```
src/city/power/
├── generate.ts           # Power generation (new)
├── distribute.ts         # Power distribution (new)
├── blackout.ts           # Blackout trigger (new)
├── restore.ts            # Power restoration (new)
├── darken.ts             # Area darkening (new)
├── cause.ts              # Blackout cause (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Power must compile. Outages must affect lighting.

## Production caller chain

Entry: `src/city/power/generate.ts`. Power used by city simulation.

## Cross-repo seams

None.
