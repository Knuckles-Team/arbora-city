# GAME-JOIN-SERVERLIST — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Server list provides a public directory of game servers. Players browse, filter, and favorite servers. The system handles server listing, filtering by game mode and region, and server rating.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Server hosting. Networking module.
- **Storage**: In-memory server list.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Join subsystem.
- **Performance Goals**: Server list refresh within five seconds.
- **Constraints**: Public server list. No registration required.
- **Scale/Scope**: Unlimited servers in list.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/join/serverlist/
├── query.ts              # Server list query (new)
├── filter.ts             # Server filtering (new)
├── sort.ts               # Server sorting (new)
├── connect.ts            # List connect (new)
├── favorite.ts           # Server favoriting (new)
├── unfavorite.ts         # Server unfavoriting (new)
├── rate.ts               # Server rating (new)
├── search.ts             # Server search (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Server list must compile. Querying must be efficient.

## Production caller chain

Entry: `src/game/join/serverlist/query.ts`. Player queries and connects.

## Cross-repo seams

None.
