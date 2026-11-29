# GAME-WEATHER-LIGHTNING — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Lightning system manages lightning strikes during storms. The system handles lightning strike generation, thunder sound, flash effects, and fire ignition.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Weather system. Audio system. Physics engine.
- **Storage**: In-memory lightning state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser with WebGL2.
- **Project Type**: Weather subsystem.
- **Performance Goals**: Lightning response within one frame.
- **Constraints**: Simple lightning at MVP. No realistic electrical simulation.
- **Scale/Scope**: Up to ten simultaneous lightning strikes.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/weather/lightning/
├── strike.ts             # Lightning generation (new)
├── thunder.ts            # Thunder sound (new)
├── flash.ts              # Sky flash (new)
├── fire.ts               # Fire ignition (new)
├── damage.ts             # Lightning damage (new)
├── chain.ts              # Lightning chain (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Lightning must compile. Visual effects must be fast.

## Production caller chain

Entry: `src/game/weather/lightning/strike.ts`. Called from weather system.

## Cross-repo seams

None.
