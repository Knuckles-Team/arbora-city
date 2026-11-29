# GAME-ENVIRONMENT-LIGHTING — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Lighting system manages all world lighting. The system handles global lighting, directional lighting, ambient lighting, point lights, and light casting.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Rendering engine. World system.
- **Storage**: In-memory light data.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser with WebGL2.
- **Project Type**: Rendering subsystem.
- **Performance Goals**: Light update within one frame.
- **Constraints**: Simple lighting model at MVP. No physically-based rendering.
- **Scale/Scope**: Up to fifty active point lights.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/environment/lighting/
├── global.ts             # Global lighting (new)
├── ambient.ts            # Ambient lighting (new)
├── point.ts              # Point light (new)
├── remove.ts             # Light removal (new)
├── color.ts              # Light color (new)
├── intensity.ts          # Light intensity (new)
├── toggle.ts             # Light toggle (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Lighting must compile. Updates must be smooth.

## Production caller chain

Entry: `src/game/environment/lighting/global.ts`. Lighting used by renderer.

## Cross-repo seams

None.
