# GAME-WEATHER-SYSTEM — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Weather system manages all weather conditions. The system handles weather type generation, transition between weather types, and visual/weather effects on the world.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: World system. Rendering engine.
- **Storage**: In-memory weather state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser with WebGL2.
- **Project Type**: World subsystem.
- **Performance Goals**: Weather transition within five seconds.
- **Constraints**: Simple weather model at MVP. No complex atmospheric simulation.
- **Scale/Scope**: Up to seven weather types with smooth transitions.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/weather/
├── clear.ts              # Clear weather (new)
├── cloudy.ts             # Cloudy weather (new)
├── rain.ts               # Rain weather (new)
├── snow.ts               # Snow weather (new)
├── fog.ts                # Fog weather (new)
├── storm.ts              # Storm weather (new)
├── transition.ts         # Weather transition (new)
├── random.ts             # Random weather (new)
├── impact.ts             # Weather impact (new)
├── duration.ts           # Weather duration (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Weather must compile. Visual effects must work with renderer.

## Production caller chain

Entry: `src/game/weather/clear.ts`. Weather controller manages all weather.

## Cross-repo seams

None.
