# GAME-ENVIRONMENT-SHADOWS — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Shadows system manages shadow rendering. The system handles shadow casting per object, shadow softness setting, and shadow render distance.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Environment lighting. Rendering engine.
- **Storage**: In-memory render state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Environment subsystem.
- **Performance Goals**: Render within one frame.
- **Constraints**: Simple shadows at MVP. No dynamic shadow maps.
- **Scale/Scope**: All lights cast shadows.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/environment/shadows/
├── cast.ts               # Shadow casting (new)
├── softness.ts           # Shadow softness (new)
├── distance.ts           # Shadow distance (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Shadows must compile. Rendering must be smooth.

## Production caller chain

Entry: `src/game/environment/shadows/cast.ts`. Used by lighting.

## Cross-repo seams

None.
