# GAME-PHYSICS-WATER — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Water physics system manages water interaction. The system handles buoyancy force, water drag, water wave simulation, and water surface detection.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Physics gravity. Vehicle system.
- **Storage**: In-memory physics state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Physics subsystem.
- **Performance Goals**: Physics update within one frame.
- **Constraints**: Simple buoyancy at MVP. No complex fluid dynamics.
- **Scale/Scope**: All vehicles and characters interact with water.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/physics/water/
├── buoyancy.ts           # Buoyancy (new)
├── drag.ts               # Water drag (new)
├── waves.ts              # Waves (new)
├── detect.ts             # Surface detection (new)
├── float.ts              # Floating (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Water must compile. Buoyancy must be stable.

## Production caller chain

Entry: `src/game/physics/water/buoyancy.ts`. Used by physics engine.

## Cross-repo seams

None.
