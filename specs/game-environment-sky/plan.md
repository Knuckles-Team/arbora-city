# GAME-ENVIRONMENT-SKY — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Sky system manages the sky rendering. The system handles skybox changes, sky colors based on time, sun position, and star rendering at night.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: World system. Rendering engine.
- **Storage**: In-memory sky state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: World subsystem.
- **Performance Goals**: Sky update within one frame.
- **Constraints**: Simple skybox at MVP. No dynamic sky generation.
- **Scale/Scope**: Sky changes with time of day.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/environment/sky/
├── skybox.ts             # Skybox (new)
├── colors.ts             # Sky colors (new)
├── sun.ts                # Sun position (new)
├── stars.ts              # Stars (new)
├── clouds.ts             # Clouds (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Sky must compile. Transitions must be smooth.

## Production caller chain

Entry: `src/game/environment/sky/skybox.ts`. Used by world system.

## Cross-repo seams

None.
