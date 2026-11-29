# GAME-ENVIRONMENT-FOG — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Fog system manages atmospheric fog. The system handles fog types, fog density, fog distance, and fog color.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Environment lighting. Rendering engine.
- **Storage**: In-memory environment state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Environment subsystem.
- **Performance Goals**: Fog update within one frame.
- **Constraints**: Simple fog at MVP. No volumetric fog.
- **Scale/Scope**: Up to three fog types.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/environment/fog/
├── type.ts               # Fog type (new)
├── density.ts            # Fog density (new)
├── distance.ts           # Fog distance (new)
├── color.ts              # Fog color (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Fog must compile. Rendering must be smooth.

## Production caller chain

Entry: `src/game/environment/fog/type.ts`. Used by environment lighting.

## Cross-repo seams

None.
