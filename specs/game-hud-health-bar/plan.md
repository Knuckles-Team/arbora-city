# GAME-HUD-HEALTH — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

HUD health system manages the health bar display. The system handles health bar rendering, health bar animation, health bar color changes, and health bar pulse.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: HUD system. Player stats.
- **Storage**: In-memory HUD state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser with HTML overlay.
- **Project Type**: HUD subsystem.
- **Performance Goals**: Health update within one frame.
- **Constraints**: Simple HTML overlay at MVP. No custom HUD renderer.
- **Scale/Scope**: One health bar per player.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/hud/health/
├── render.ts             # Health render (new)
├── update.ts             # Health update (new)
├── color.ts              # Health color (new)
├── decrease.ts           # Health decrease (new)
├── pulse.ts              # Health pulse (new)
├── toggle.ts             # Health toggle (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

HUD must compile. Updates must be smooth.

## Production caller chain

Entry: `src/game/hud/health/render.ts`. HUD system used by all HUD elements.

## Cross-repo seams

None.
