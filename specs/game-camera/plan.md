# GAME-CAMERA — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Camera system manages the 3D view. The system handles first-person view, third-person view, cutscenes, camera shake, and field of view adjustment.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Three.js rendering engine. FPS controls.
- **Storage**: In-memory camera state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser with WebGL2.
- **Project Type**: Camera subsystem.
- **Performance Goals**: Camera updates within one frame.
- **Constraints**: No cinematic camera at MVP. Player-controlled only.
- **Scale/Scope**: Up to three view modes.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/camera/
├── fpv.ts                # First-person view (new)
├── tpv.ts                # Third-person view (new)
├── fov.ts                # FOV adjustment (new)
├── shake.ts              # Camera shake (new)
├── smooth.ts             # Smooth rotation (new)
├── target.ts             # Camera target (new)
├── clamp.ts              # Angle clamping (new)
├── transition.ts         # View transition (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Camera must compile. Three.js camera must be managed correctly.

## Production caller chain

Entry: `src/game/camera/fpv.ts`. Called from FPS controls and game engine.

## Cross-repo seams

None.
