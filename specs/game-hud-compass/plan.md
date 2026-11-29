# GAME-HUD-COMPASS — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Compass system manages the compass display. The system handles compass rendering, direction markers, compass zoom, and compass heading.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: HUD system. Camera system.
- **Storage**: In-memory HUD state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: HUD subsystem.
- **Performance Goals**: Update within one frame.
- **Constraints**: Simple compass at MVP. No 3D compass.
- **Scale/Scope**: One compass per player.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/hud/compass/
├── render.ts             # Rendering (new)
├── directions.ts         # Directions (new)
├── heading.ts            # Heading update (new)
├── marker.ts             # Objective marker (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Compass must compile. Updates must be smooth.

## Production caller chain

Entry: `src/game/hud/compass/render.ts`. Used by HUD system.

## Cross-repo seams

None.
