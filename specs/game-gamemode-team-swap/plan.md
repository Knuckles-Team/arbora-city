# GAME-GAMEMODE-TEAM-SWAP — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Team swap system manages mid-match team swapping. The system handles player team swap request, team rebalance on swap, and team reassignment confirmation.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Game modes. Multiplayer sessions.
- **Storage**: In-memory session state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Game modes subsystem.
- **Performance Goals**: Swap within one second.
- **Constraints**: Simple swap at MVP. No complex rebalance.
- **Scale/Scope**: One swap per match per player.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/gamemode/team-swap/
├── request.ts            # Swap request (new)
├── rebalance.ts          # Team rebalance (new)
├── confirm.ts            # Confirmation (new)
├── reset.ts              # Position reset (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Swap must compile. Rebalance must be fair.

## Production caller chain

Entry: `src/game/gamemode/team-swap/request.ts`. Used by game modes.

## Cross-repo seams

None.
