# GAME-GAMEMODE-VOTE-KICK — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Vote kick system manages player vote kicks. The system handles vote kick initiation, vote kick display to all players, and vote kick result resolution.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Voting system. Multiplayer sessions.
- **Storage**: In-memory session state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Game modes subsystem.
- **Performance Goals**: Vote within five seconds.
- **Constraints**: Simple vote at MVP. No complex vote types.
- **Scale/Scope**: Up to thirty-two players voting.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/gamemode/vote-kick/
├── initiate.ts           # Vote initiation (new)
├── display.ts            # Vote display (new)
├── resolve.ts            # Vote resolution (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Vote kick must compile. Results must be accurate.

## Production caller chain

Entry: `src/game/gamemode/vote-kick/initiate.ts`. Used by voting.

## Cross-repo seams

None.
