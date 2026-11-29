# GAME-CITY-WATER-SYSTEM — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Water system manages water bodies in the city. The system handles river generation, lake placement, water flow, and water-based vehicle navigation.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: City tilemap. Vehicle system.
- **Storage**: In-memory city data.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: City subsystem.
- **Performance Goals**: Water update within one second.
- **Constraints**: Simple bodies at MVP. No complex current simulation.
- **Scale/Scope**: Up to ten water bodies.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/city/water/
├── river.ts              # River generation (new)
├── lake.ts               # Lake placement (new)
├── flow.ts               # Water flow (new)
├── navigate.ts           # Navigation (new)
├── render.ts             # Rendering (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Water must compile. Flow must be smooth.

## Production caller chain

Entry: `src/game/city/water/river.ts`. Used by city tilemap.

## Cross-repo seams

None.
