# GAME-PLAYER-STAMINA — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Stamina system manages player stamina. The system handles stamina depletion on actions, stamina regeneration over time, stamina-based actions, and stamina display.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Mechanics. HUD system.
- **Storage**: In-memory player state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Mechanics subsystem.
- **Performance Goals**: Stamina update within one frame.
- **Constraints**: Simple stamina at MVP. No complex action costs.
- **Scale/Scope**: One stamina pool per player.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/player/stamina/
├── deplete.ts            # Stamina depletion (new)
├── regen.ts              # Stamina regeneration (new)
├── check.ts              # Availability check (new)
├── display.ts            # Stamina display (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Stamina must compile. Bar must be accurate.

## Production caller chain

Entry: `src/game/player/stamina/deplete.ts`. Used by mechanics.

## Cross-repo seams

None.
