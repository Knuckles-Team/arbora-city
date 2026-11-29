# GAME-RENDERING-MOTIONBLUR — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Motion blur system manages the motion blur post-processing effect. The system handles blur intensity based on camera speed, blur area selection, and blur quality level.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Rendering FX. Camera system.
- **Storage**: In-memory render state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Rendering subsystem.
- **Performance Goals**: Render within one frame.
- **Constraints**: Simple blur at MVP. No temporal blur.
- **Scale/Scope**: Motion blur affects full screen.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/rendering/motion-blur/
├── intensity.ts          # Blur intensity (new)
├── vector.ts             # Motion vectors (new)
├── render.ts             # Blur rendering (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Motion blur must compile. Rendering must be smooth.

## Production caller chain

Entry: `src/game/rendering/motion-blur/intensity.ts`. Used by rendering FX.

## Cross-repo seams

None.
