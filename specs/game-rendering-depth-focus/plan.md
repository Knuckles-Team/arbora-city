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

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/rendering/depth-focus/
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

Entry: `src/game/rendering/depth-focus/focal.ts`. Used by rendering FX.

## Cross-repo seams

None.
