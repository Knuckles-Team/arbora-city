# GAME-VEHICLES-BOATS — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Boat system manages all boat-type vehicles. The system handles boat types, water physics, boat steering, engine throttle, and passenger capacity.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: MCP vehicle. Physics engine.
- **Storage**: In-memory vehicle data.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Vehicle subsystem.
- **Performance Goals**: Boat response within one hundred milliseconds.
- **Constraints**: Simple water physics at MVP. No wave simulation.
- **Scale/Scope**: Up to ten boat types.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/vehicles/boats/
├── define.ts             # Boat definition (new)
├── enter.ts              # Boat entry (new)
├── exit.ts               # Boat exit (new)
├── steer.ts              # Boat steering (new)
├── throttle.ts           # Boat throttle (new)
├── resistance.ts         # Water resistance (new)
├── passengers.ts         # Boat passengers (new)
├── collision.ts          # Boat collision (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Boats must compile. Water physics must feel right.

## Production caller chain

Entry: `src/game/vehicles/boats/define.ts`. Boat definitions used by vehicle system.

## Cross-repo seams

None.
