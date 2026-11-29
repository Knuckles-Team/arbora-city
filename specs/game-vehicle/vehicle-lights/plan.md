# GAME-VEHICLE-LIGHTS — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Vehicle lights system manages all vehicle lighting. The system handles headlight placement, taillight placement, brake light activation, and indicator light blinking.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Vehicle system. Lighting system.
- **Storage**: In-memory vehicle state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Vehicle subsystem.
- **Performance Goals**: Light update within one frame.
- **Constraints**: Simple lights at MVP. No complex light beams.
- **Scale/Scope**: All vehicles have full light sets.


## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/vehicle/lights/
├── headlights.ts         # Headlight placement (new)
├── taillights.ts         # Taillight placement (new)
├── brake.ts              # Brake lights (new)
├── indicator.ts          # Indicator lights (new)
├── toggle.ts             # Light toggle (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Lights must compile. Activation must be correct.

## Production caller chain

Entry: `src/vehicle/lights/headlights.ts`. Used by vehicle system.

## Cross-repo seams

None.
