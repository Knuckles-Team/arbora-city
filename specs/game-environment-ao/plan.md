# GAME-ENVIRONMENT-AO — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

AO system manages ambient occlusion rendering. The system handles AO type selection, AO strength setting, and AO per-frame update.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Environment lighting. Rendering engine.
- **Storage**: In-memory render state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Environment subsystem.
- **Performance Goals**: Render within one frame.
- **Constraints**: Simple AO at MVP. No SSAO.
- **Scale/Scope**: AO affects full screen.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/environment/ao/
├── type.ts               # AO type (new)
├── strength.ts           # AO strength (new)
├── update.ts             # AO update (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

AO must compile. Rendering must be smooth.

## Production caller chain

Entry: `src/game/environment/ao/type.ts`. Used by lighting.

## Cross-repo seams

None.
