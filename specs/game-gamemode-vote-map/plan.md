# GAME-GAMEMODE-VOTE-MAP — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Vote map system manages map change votes. The system handles map options presentation, vote collection, and map change on majority vote.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Voting system. Game modes.
- **Storage**: In-memory session state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Game modes subsystem.
- **Performance Goals**: Vote within five seconds.
- **Constraints**: Simple vote at MVP.
- **Scale/Scope**: Up to thirty-two players voting.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/gamemode/vote-map/
├── options.ts            # Map options (new)
├── collect.ts            # Vote collection (new)
├── change.ts             # Map change (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Vote map must compile. Map change must work.

## Production caller chain

Entry: `src/game/gamemode/vote-map/options.ts`. Used by voting.

## Cross-repo seams

None.
