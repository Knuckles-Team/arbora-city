# GAME-RENDERING-LOD — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

LOD system manages level of detail for rendered objects. The system handles LOD level definitions, LOD switching based on distance, and LOD distance settings.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: World system. Rendering engine.
- **Storage**: In-memory render state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: World subsystem.
- **Performance Goals**: LOD switch within one frame.
- **Constraints**: Simple LOD at MVP. No complex LOD morphing.
- **Scale/Scope**: Up to four LOD levels per object.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/rendering/lod/
├── define.ts             # LOD definition (new)
├── switch.ts             # LOD switching (new)
├── distances.ts          # Distance settings (new)
├── fade.ts               # LOD fading (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

LOD must compile. Switching must be smooth.

## Production caller chain

Entry: `src/game/rendering/lod/define.ts`. Used by world system.

## Cross-repo seams

None.
