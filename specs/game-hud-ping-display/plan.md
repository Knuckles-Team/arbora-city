# GAME-HUD-PING-DISPLAY — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Ping display system manages the ping indicator on the HUD. The system handles ping value rendering, ping color coding based on quality, and ping status icon display.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: HUD system. Networking.
- **Storage**: In-memory HUD state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: HUD subsystem.
- **Performance Goals**: Update within one second.
- **Constraints**: Simple ping at MVP. No complex latency tracking.
- **Scale/Scope**: One ping display per player.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/hud/ping-display/
├── value.ts              # Ping value (new)
├── color.ts              # Ping coloring (new)
├── icon.ts               # Ping icon (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Ping display must compile. Coloring must be accurate.

## Production caller chain

Entry: `src/game/hud/ping-display/value.ts`. Used by HUD.

## Cross-repo seams

None.
