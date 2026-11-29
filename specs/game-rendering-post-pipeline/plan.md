# GAME-RENDERING-POSTPIPELINE — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Post-processing pipeline system manages the render pipeline. The system handles effect ordering, pipeline configuration, pipeline toggling, and performance monitoring.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Rendering FX.
- **Storage**: In-memory render state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Rendering subsystem.
- **Performance Goals**: Pipeline render within one frame.
- **Constraints**: Simple pipeline at MVP. No dynamic effect reordering.
- **Scale/Scope**: Up to ten effects in pipeline.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/rendering/post-pipeline/
├── order.ts              # Pipeline order (new)
├── configure.ts          # Pipeline configuration (new)
├── toggle.ts             # Pipeline toggle (new)
├── render.ts             # Pipeline rendering (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Pipeline must compile. Effects must render correctly.

## Production caller chain

Entry: `src/game/rendering/post-pipeline/order.ts`. Used by rendering FX.

## Cross-repo seams

None.
