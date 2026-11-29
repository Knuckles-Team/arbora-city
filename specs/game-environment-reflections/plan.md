# GAME-ENVIRONMENT-REFLECTIONS — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Reflections system manages environment reflections. The system handles reflection type selection, reflection quality, and reflection cube map generation.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Environment lighting. Rendering engine.
- **Storage**: In-memory render state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Environment subsystem.
- **Performance Goals**: Render within one frame.
- **Constraints**: Simple reflections at MVP. No ray-traced reflections.
- **Scale/Scope**: Reflections on all reflective surfaces.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/environment/reflections/
├── type.ts               # Reflection type (new)
├── quality.ts            # Reflection quality (new)
├── cubemap.ts            # Cube map generation (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Reflections must compile. Rendering must be smooth.

## Production caller chain

Entry: `src/game/environment/reflections/type.ts`. Used by lighting.

## Cross-repo seams

None.
