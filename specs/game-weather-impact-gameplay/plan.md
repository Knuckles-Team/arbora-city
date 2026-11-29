# GAME-WEATHER-IMPACT-GAME — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Weather gameplay impact system manages weather effects on gameplay. The system handles traction modification, visibility reduction, movement speed modification, and audio changes.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Weather system. Vehicle system. FPS controls.
- **Storage**: In-memory weather state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Weather subsystem.
- **Performance Goals**: Impact update within one second.
- **Constraints**: Simple effects at MVP. No complex physics.
- **Scale/Scope**: All gameplay affected by weather.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/weather/impact-game/
├── rain-traction.ts      # Rain traction (new)
├── fog-vis.ts            # Fog visibility (new)
├── snow-slow.ts          # Snow slow (new)
├── rain-sound.ts         # Rain sound (new)
├── rain-gun.ts           # Rain gun range (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Impact must compile. Effects must be consistent.

## Production caller chain

Entry: `src/game/weather/impact-game/rain-traction.ts`. Used by weather system.

## Cross-repo seams

None.
