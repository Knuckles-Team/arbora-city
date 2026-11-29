# GAME-RENDERING-COLOR — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Color grading system manages post-processing color output. The system handles LUT (lookup table) application, color grade intensity, and per-scene color adjustment.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Rendering FX. Rendering engine.
- **Storage**: In-memory render state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Rendering subsystem.
- **Performance Goals**: Render within one frame.
- **Constraints**: Simple color grade at MVP. No complex LUT.
- **Scale/Scope**: Color grading affects full screen.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/rendering/color-grade/
├── lut.ts                # Color LUT (new)
├── intensity.ts          # Color intensity (new)
├── scene.ts              # Scene color (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Color grading must compile. Rendering must be smooth.

## Production caller chain

Entry: `src/game/rendering/color-grade/lut.ts`. Used by rendering FX.

## Cross-repo seams

None.
