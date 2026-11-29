# GAME-RENDERING-BLOOM — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Bloom system manages bloom post-processing. The system handles bloom intensity, bloom threshold, bloom color, and bloom area calculation.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Rendering FX. Rendering engine.
- **Storage**: In-memory render state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Rendering subsystem.
- **Performance Goals**: Bloom render within one frame.
- **Constraints**: Simple bloom at MVP. No complex bloom algorithms.
- **Scale/Scope**: Bloom active on all bright sources.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/rendering/bloom/
├── intensity.ts          # Bloom intensity (new)
├── threshold.ts          # Bloom threshold (new)
├── color.ts              # Bloom color (new)
├── area.ts               # Bloom area (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Bloom must compile. Rendering must be smooth.

## Production caller chain

Entry: `src/game/rendering/bloom/intensity.ts`. Used by rendering FX.

## Cross-repo seams

None.
