# GAME-VEHICLE-REPAIR — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Repair system manages vehicle repairs. The system handles damage tracking, repair costs, repair garages, and auto-repair at garages.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Vehicle system. Economy shops.
- **Storage**: In-memory vehicle state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Vehicle subsystem.
- **Performance Goals**: Repair within five seconds.
- **Constraints**: Simple repair at MVP. No part-by-part repair.
- **Scale/Scope**: All vehicles can be repaired.


## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/vehicle/repair/
├── track.ts              # Damage tracking (new)
├── cost.ts               # Repair cost (new)
├── repair.ts             # Repair (new)
├── place.ts              # Garage placement (new)
├── deduct.ts             # Cost deduction (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Repair must compile. Costs must be fair.

## Production caller chain

Entry: `src/vehicle/repair/track.ts`. Used by vehicle system.

## Cross-repo seams

None.
