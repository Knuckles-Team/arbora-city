# GAME-RENDERING-VIGNETTE — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Vignette system manages the vignette post-processing effect. The system handles vignette intensity, vignette color, and vignette style (hard or soft edge).

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Rendering FX.
- **Storage**: In-memory render state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Rendering subsystem.
- **Performance Goals**: Render within one frame.
- **Constraints**: Simple vignette at MVP.
- **Scale/Scope**: Vignette affects full screen.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/rendering/vignette/
├── intensity.ts          # Vignette intensity (new)
├── color.ts              # Vignette color (new)
├── style.ts              # Vignette style (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Vignette must compile. Effect must be smooth.

## Production caller chain

Entry: `src/game/rendering/vignette/intensity.ts`. Used by rendering FX.

## Cross-repo seams

None.
