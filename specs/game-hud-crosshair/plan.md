# GAME-HUD-CROSSHAIR — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Crosshair system manages the on-screen crosshair. The system handles crosshair rendering, crosshair style selection, crosshair state changes based on movement/action, and crosshair gap adjustment.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: HUD system. Rendering engine.
- **Storage**: In-memory HUD state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: HUD subsystem.
- **Performance Goals**: Update within one frame.
- **Constraints**: Simple crosshair at MVP. No animated crosshair.
- **Scale/Scope**: One crosshair per player.

## Project Structure

```
src/hud/crosshair/
├── render.ts             # Crosshair rendering (new)
├── style.ts              # Style selection (new)
├── gap.ts                # Gap adjustment (new)
├── hide.ts               # Hiding (new)
├── move.ts               # Movement-based change (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Crosshair must compile. Rendering must be smooth.

## Production caller chain

Entry: `src/hud/crosshair/render.ts`. Used by HUD.

## Cross-repo seams

None.
