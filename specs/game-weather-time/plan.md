# GAME-WEATHER-TIME — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Time system manages the day-night cycle. The system handles time progression, sunrise, sunset, moon phases, and time-based lighting changes.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Weather system. Rendering engine.
- **Storage**: In-memory time state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser with WebGL2.
- **Project Type**: World subsystem.
- **Performance Goals**: Time update within one frame.
- **Constraints**: Simple time cycle at MVP. No astronomical calculations.
- **Scale/Scope**: One full day-night cycle per sixty seconds.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/weather/time/
├── progress.ts           # Time progression (new)
├── sunrise.ts            # Sunrise rendering (new)
├── sunset.ts             # Sunset rendering (new)
├── ambient.ts            # Ambient light (new)
├── sun.ts                # Sun position (new)
├── nightvision.ts        # Night vision (new)
├── moon.ts               # Moon phases (new)
├── npc-time.ts           # Time-based NPC (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Time must compile. Lighting must update smoothly.

## Production caller chain

Entry: `src/game/weather/time/progress.ts`. Time controller updates all time-related systems.

## Cross-repo seams

None.
