# GAME-HUD-SCOREBOARD — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Scoreboard system manages the scoreboard UI. The system handles scoreboard display, player statistics on scoreboard, scoreboard sorting, and scoreboard toggle.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: HUD system. Player stats.
- **Storage**: In-memory HUD state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: HUD subsystem.
- **Performance Goals**: Display within one hundred milliseconds.
- **Constraints**: Simple scoreboard at MVP. No animated transitions.
- **Scale/Scope**: One scoreboard per match.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/hud/scoreboard/
├── toggle.ts             # Scoreboard toggle (new)
├── stats.ts              # Player stats (new)
├── sort.ts               # Sorting (new)
├── team.ts               # Team scores (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Scoreboard must compile. Display must be clear.

## Production caller chain

Entry: `src/game/hud/scoreboard/toggle.ts`. Used by HUD.

## Cross-repo seams

None.
