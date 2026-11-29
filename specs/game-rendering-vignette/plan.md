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

## Project Structure

```
src/rendering/vignette/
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

Entry: `src/rendering/vignette/intensity.ts`. Used by rendering FX.

## Cross-repo seams

None.
