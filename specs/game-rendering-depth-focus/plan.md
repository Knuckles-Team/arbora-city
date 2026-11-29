# GAME-RENDERING-DOF — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

DOF system manages depth of field post-processing. The system handles blur based on depth, focal point control, and aperture settings.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Rendering FX. Camera system.
- **Storage**: In-memory render state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Rendering subsystem.
- **Performance Goals**: Render within one frame.
- **Constraints**: Simple DOF at MVP. No bokeh simulation.
- **Scale/Scope**: DOF affects full screen.

## Project Structure

```
src/rendering/depth-focus/
├── focal.ts              # Focal distance (new)
├── aperture.ts           # Aperture setting (new)
├── blur.ts               # Depth blur (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

DOF must compile. Blurring must be smooth.

## Production caller chain

Entry: `src/rendering/depth-focus/focal.ts`. Used by rendering FX.

## Cross-repo seams

None.
