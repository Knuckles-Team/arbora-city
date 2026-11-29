# GAME-RENDERING-FX — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Rendering effects system manages post-processing effects. The system handles bloom, motion blur, depth of field, color grading, vignette, and chromatic aberration.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Rendering engine. World system.
- **Storage**: In-memory effect state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser with WebGL2.
- **Project Type**: Rendering subsystem.
- **Performance Goals**: Effect render within one frame.
- **Constraints**: Post-processing at MVP. No complex shaders.
- **Scale/Scope**: Up to eight simultaneous effects.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/rendering/fx/
├── bloom.ts              # Bloom effect (new)
├── blur.ts               # Motion blur (new)
├── dof.ts                # Depth of field (new)
├── grading.ts            # Color grading (new)
├── vignette.ts           # Vignette (new)
├── aberration.ts         # Chromatic aberration (new)
├── combine.ts            # Effect combining (new)
├── toggle.ts             # Effect toggle (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Effects must compile. Post-processing must be performant.

## Production caller chain

Entry: `src/game/rendering/fx/bloom.ts`. Effect pipeline combines all effects.

## Cross-repo seams

None.
