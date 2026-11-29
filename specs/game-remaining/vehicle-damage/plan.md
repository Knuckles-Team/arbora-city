# GAME-VEHICLE-DAMAGE — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Vehicle damage system manages vehicle damage. The system handles damage detection, damage visualization, damage effects on handling, and vehicle destruction.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Vehicle system. Physics engine.
- **Storage**: In-memory vehicle state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Vehicle subsystem.
- **Performance Goals**: Damage update within one frame.
- **Constraints**: Simple damage at MVP. No part-by-part damage.
- **Scale/Scope**: All vehicles track damage.


## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/vehicle/damage/
├── apply.ts              # Damage application (new)
├── visual.ts             # Damage visualization (new)
├── handle.ts             # Handling degradation (new)
├── smoke.ts              # Smoke generation (new)
├── destroy.ts            # Vehicle destruction (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Damage must compile. Handling must degrade smoothly.

## Production caller chain

Entry: `src/vehicle/damage/apply.ts`. Used by vehicle system.

## Cross-repo seams

None.
