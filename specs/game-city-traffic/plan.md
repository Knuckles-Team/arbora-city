# GAME-CITY-TRAFFIC — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Traffic system manages road traffic. The system handles traffic generation, vehicle flow, traffic patterns, traffic lights, and congestion.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: City simulation. Vehicle system.
- **Storage**: In-memory traffic state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: City subsystem.
- **Performance Goals**: Traffic update within one second.
- **Constraints**: Simple traffic at MVP. No complex route planning.
- **Scale/Scope**: Up to five hundred vehicles on roads.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/city/traffic/
├── generate.ts           # Traffic generation (new)
├── flow.ts               # Vehicle flow (new)
├── intersection.ts       # Intersections (new)
├── lights.ts             # Traffic lights (new)
├── congest.ts            # Congestion detection (new)
├── reroute.ts            # Rerouting (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Traffic must compile. Flow must be smooth.

## Production caller chain

Entry: `src/game/city/traffic/generate.ts`. Traffic used by city simulation.

## Cross-repo seams

None.
