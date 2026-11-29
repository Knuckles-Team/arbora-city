# GAME-SERVERLIST-SORT — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Server list sort system manages server list sorting. The system handles sort options, sort direction, and default sorting.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Server list filters.
- **Storage**: In-memory sort state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Join subsystem.
- **Performance Goals**: Sort update within one second.
- **Constraints**: Simple sorting at MVP.
- **Scale/Scope**: Up to five sort options.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/serverlist/sort/
├── playercount.ts        # Player count sort (new)
├── ping.ts               # Ping sort (new)
├── rating.ts             # Rating sort (new)
├── name.ts               # Name sort (new)
├── direction.ts          # Sort direction (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Sort must compile. Results must be correct.

## Production caller chain

Entry: `src/game/serverlist/sort/playercount.ts`. Used by server list.

## Cross-repo seams

None.
