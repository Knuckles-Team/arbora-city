# GAME-VEHICLE-THEFT — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Vehicle system handles player interaction with vehicles. The system handles vehicle entry, driving, steering, braking, and vehicle theft.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Core mechanics. Physics engine.
- **Storage**: In-memory vehicle state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Vehicle subsystem.
- **Performance Goals**: Vehicle control response within one hundred milliseconds.
- **Constraints**: Simple vehicle physics at MVP. No tire simulation.
- **Scale/Scope**: Up to fifty vehicles active at once.


## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/vehicle/
├── enter.ts              # Vehicle entry (new)
├── exit.ts               # Vehicle exit (new)
├── accelerate.ts         # Acceleration (new)
├── brake.ts              # Braking (new)
├── steer.ts              # Steering (new)
├── horn.ts               # Vehicle horn (new)
├── lock.ts               # Vehicle lock (new)
├── damage.ts             # Vehicle damage (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Vehicle system must compile. Vehicle physics must be stable.

## Production caller chain

Entry: `src/vehicle/enter.ts`. Called from core game mechanics.

## Cross-repo seams

None.
