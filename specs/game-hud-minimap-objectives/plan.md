# GAME-HUD-MINIMAP-OBJECTIVES — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Minimap objective system manages objective markers. The system handles waypoint placement, waypoint navigation, waypoint progress, and waypoint display.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Minimap. Mission system.
- **Storage**: In-memory HUD state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: HUD subsystem.
- **Performance Goals**: Marker update within one frame.
- **Constraints**: Simple markers at MVP. No complex waypoints.
- **Scale/Scope**: Up to five active waypoints.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/hud/minimap/objectives/
├── place.ts              # Waypoint placement (new)
├── navigate.ts           # Navigation (new)
├── progress.ts           # Progress display (new)
├── remove.ts             # Waypoint removal (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Objectives must compile. Navigation must work.

## Production caller chain

Entry: `src/game/hud/minimap/objectives/place.ts`. Used by minimap.

## Cross-repo seams

None.
