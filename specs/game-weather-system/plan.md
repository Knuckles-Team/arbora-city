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

## Project Structure

```
src/weather/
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

Entry: `src/weather/clear.ts`. Weather controller manages all weather.

## Cross-repo seams

None.
