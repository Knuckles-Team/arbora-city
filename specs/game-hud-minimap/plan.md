# GAME-HUD-MINIMAP — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

HUD minimap system manages the minimap display. The system handles minimap rendering, entity icons, minimap zoom, minimap rotation, and minimap boundaries.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: World system. HUD system.
- **Storage**: In-memory HUD state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser with HTML overlay.
- **Project Type**: HUD subsystem.
- **Performance Goals**: Minimap update within one frame.
- **Constraints**: Simple canvas rendering at MVP. No 3D minimap.
- **Scale/Scope**: One minimap per player.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/hud/minimap/
├── render.ts             # Minimap render (new)
├── player.ts             # Player icon (new)
├── npcs.ts               # NPC icons (new)
├── zoom.ts               # Minimap zoom (new)
├── rotate.ts             # Minimap rotation (new)
├── icons.ts              # Entity icons (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Minimap must compile. Updates must be smooth.

## Production caller chain

Entry: `src/game/hud/minimap/render.ts`. HUD system used by all HUD elements.

## Cross-repo seams

None.
