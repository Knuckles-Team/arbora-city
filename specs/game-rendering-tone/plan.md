# GAME-RENDERING-TONE — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Tone mapping system manages HDR-to-LDR conversion. The system handles tone mapping type selection, exposure value adjustment, and HDR render pipeline integration.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Rendering FX. Rendering engine.
- **Storage**: In-memory render state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Rendering subsystem.
- **Performance Goals**: Render within one frame.
- **Constraints**: Simple tone mapping at MVP. No complex HDR.
- **Scale/Scope**: Tone mapping affects full screen.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/rendering/tone/
├── type.ts               # Tone mapping type (new)
├── exposure.ts           # Exposure adjustment (new)
├── pipeline.ts           # HDR pipeline (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Tone mapping must compile. Rendering must be smooth.

## Production caller chain

Entry: `src/game/rendering/tone/type.ts`. Used by rendering FX.

## Cross-repo seams

None.
