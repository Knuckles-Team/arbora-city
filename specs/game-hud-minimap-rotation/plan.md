# GAME-HUD-MINIMAP-ROTATION — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Minimap rotation system manages map rotation. The system handles north-up mode toggle, heading-based rotation, and rotation animation.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: HUD minimap. World system.
- **Storage**: In-memory HUD state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: HUD subsystem.
- **Performance Goals**: Update within one frame.
- **Constraints**: Simple rotation at MVP.
- **Scale/Scope**: One minimap per player.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/hud/minimap-rotation/
├── northup.ts          # North-up mode (new)
├── heading.ts          # Heading rotation (new)
├── animate.ts          # Rotation animation (new)
└── index.ts            # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Minimap rotation must compile. Rotation must be smooth.

## Production caller chain

Entry: `src/game/hud/minimap-rotation/northup.ts`. Used by minimap.

## Cross-repo seams

None.
