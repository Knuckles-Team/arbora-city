# GAME-RENDERING-SHADOWS — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Shadow system manages all shadow rendering. The system handles shadow map generation, shadow cascades, shadow filtering, and shadow optimization.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Rendering engine.
- **Storage**: In-memory shadow state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser with WebGL2.
- **Project Type**: Rendering subsystem.
- **Performance Goals**: Shadow render within one frame.
- **Constraints**: Simple shadow maps at MVP. No PCF hardware filtering.
- **Scale/Scope**: Up to four shadow cascades.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/rendering/shadows/
├── generate.ts           # Shadow map generation (new)
├── cascades.ts           # Shadow cascades (new)
├── filter.ts             # Shadow filtering (new)
├── update.ts             # Shadow update (new)
├── cast.ts               # Shadow casting (new)
├── receive.ts            # Shadow receiving (new)
├── cull.ts               # Shadow culling (new)
├── toggle.ts             # Shadow toggle (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Shadows must compile. Performance must be optimized.

## Production caller chain

Entry: `src/game/rendering/shadows/generate.ts`. Shadow system used by renderer.

## Cross-repo seams

None.
