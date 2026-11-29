# GAME-WEATHER-PRECIPITATION — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Precipitation system manages rain and snow particle effects. The system handles particle generation, particle physics, wet surface effects, and puddle formation.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Weather system. Rendering engine.
- **Storage**: In-memory particle state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser with WebGL2.
- **Project Type**: Weather subsystem.
- **Performance Goals**: Particle rendering within one frame.
- **Constraints**: Simple particle system. No fluid dynamics.
- **Scale/Scope**: Up to fifty thousand particles active.

## Project Structure

```
src/weather/precipitation/
├── rain-particles.ts     # Rain generation (new)
├── snow-particles.ts     # Snow generation (new)
├── physics.ts            # Particle physics (new)
├── render.ts             # Particle rendering (new)
├── wet.ts                # Wet surfaces (new)
├── puddles.ts            # Puddle formation (new)
├── accumulate.ts         # Snow accumulation (new)
├── collision.ts          # Particle collision (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Precipitation must compile. Rendering must be performant.

## Production caller chain

Entry: `src/weather/precipitation/rain-particles.ts`. Called from weather system.

## Cross-repo seams

None.
