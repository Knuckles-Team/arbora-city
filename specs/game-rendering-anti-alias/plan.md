# GAME-RENDERING-AA — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Anti-aliasing system manages edge smoothing. The system handles AA type selection (MSAA, FXAA, SMAA), AA strength, and performance impact monitoring.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Rendering FX. Rendering engine.
- **Storage**: In-memory render state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Rendering subsystem.
- **Performance Goals**: Render within one frame.
- **Constraints**: Simple AA at MVP. No temporal AA.
- **Scale/Scope**: AA applied to full screen.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/rendering/anti-alias/
├── type.ts               # AA type selection (new)
├── apply.ts              # AA application (new)
├── monitor.ts            # Performance monitoring (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Anti-aliasing must compile. Rendering must be smooth.

## Production caller chain

Entry: `src/game/rendering/anti-alias/type.ts`. Used by rendering FX.

## Cross-repo seams

None.
