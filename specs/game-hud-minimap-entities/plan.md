# GAME-HUD-MINIMAP-ENTITIES — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Minimap entity system manages entity icons. The system handles entity type icons, minimap zoom levels, and minimap filtering.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Minimap. World system.
- **Storage**: In-memory HUD state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: HUD subsystem.
- **Performance Goals**: Update within one frame.
- **Constraints**: Simple icons at MVP. No custom per-entity icons.
- **Scale/Scope**: Up to five entity types on minimap.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/hud/minimap/entities/
├── player.ts             # Player icon (new)
├── npcs.ts               # NPC icons (new)
├── vehicles.ts           # Vehicle icons (new)
├── filter.ts             # Filtering (new)
├── zoom.ts               # Zoom change (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Entities must compile. Icons must be clear.

## Production caller chain

Entry: `src/game/hud/minimap/entities/player.ts`. Used by minimap.

## Cross-repo seams

None.
