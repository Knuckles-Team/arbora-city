# GAME-HUD-MINIMAP-ROTATION — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Minimap rotation system manages map rotation. The system handles north-up mode toggle, heading-based rotation, and rotation animation.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: HUD minimap. World system.
- **Storage**: In-memory HUD state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: HUD subsystem.
- **Performance Goals**: Update within one frame.
- **Constraints**: Simple rotation at MVP.
- **Scale/Scope**: One minimap per player.

## Project Structure

```
src/hud/minimap-rotation/
├── northup.ts          # North-up mode (new)
├── heading.ts          # Heading rotation (new)
├── animate.ts          # Rotation animation (new)
└── index.ts            # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Minimap rotation must compile. Rotation must be smooth.

## Production caller chain

Entry: `src/hud/minimap-rotation/northup.ts`. Used by minimap.

## Cross-repo seams

None.
