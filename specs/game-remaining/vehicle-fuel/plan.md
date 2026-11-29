# GAME-VEHICLE-FUEL — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Fuel system manages vehicle fuel. The system handles fuel consumption, fuel gauge, fuel stations, and fuel refilling.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Vehicle system. Economy shops.
- **Storage**: In-memory vehicle state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Vehicle subsystem.
- **Performance Goals**: Fuel update within one frame.
- **Constraints**: Simple fuel at MVP. No complex engine efficiency.
- **Scale/Scope**: All vehicles have fuel.


## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/vehicle/fuel/
├── define.ts             # Capacity definition (new)
├── consume.ts            # Fuel consumption (new)
├── gauge.ts              # Fuel gauge (new)
├── refuel.ts             # Refueling (new)
├── empty.ts              # Running out (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Fuel must compile. Gauge must be accurate.

## Production caller chain

Entry: `src/vehicle/fuel/define.ts`. Used by vehicle system.

## Cross-repo seams

None.
