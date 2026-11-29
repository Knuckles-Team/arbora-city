# GAME-CITY-DRAINAGE — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Drainage system manages city water drainage. The system handles storm drain placement, water drainage simulation, flooding detection, and flood management.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: City water system. Weather system.
- **Storage**: In-memory city data.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: City subsystem.
- **Performance Goals**: Drainage update within one second.
- **Constraints**: Simple drainage at MVP. No complex hydrological simulation.
- **Scale/Scope**: Up to two hundred storm drains.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/city/drainage/
├── place.ts              # Storm drain placement (new)
├── drainage.ts           # Drainage simulation (new)
├── flood.ts              # Flooding detection (new)
├── block.ts              # Drain blocking (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Drainage must compile. Flooding must be visible.

## Production caller chain

Entry: `src/game/city/drainage/place.ts`. Used by city water.

## Cross-repo seams

None.
