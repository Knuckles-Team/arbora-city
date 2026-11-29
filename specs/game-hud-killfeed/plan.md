# GAME-HUD-KILLFEED — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Killfeed system manages the kill feed display. The system handles kill feed entry creation, kill feed position, kill feed fading, and kill feed customization.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: HUD system.
- **Storage**: In-memory HUD state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: HUD subsystem.
- **Performance Goals**: Display within fifty milliseconds.
- **Constraints**: Simple killfeed at MVP.
- **Scale/Scope**: Up to ten kill feed entries visible.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/hud/killfeed/
├── create.ts             # Entry creation (new)
├── display.ts            # Display (new)
├── fade.ts               # Entry fading (new)
├── remove.ts             # Entry removal (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Killfeed must compile. Fading must be smooth.

## Production caller chain

Entry: `src/game/hud/killfeed/create.ts`. Used by HUD.

## Cross-repo seams

None.
