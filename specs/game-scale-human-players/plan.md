# GAME-SCALE-HUMAN-PLAYERS — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Human player system manages 512 concurrent human players per game instance. The system handles player connection, session management, position synchronization, state broadcasting, and player lifecycle.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Scale architecture. Networking module. Authentication.
- **Storage**: In-memory player state per server.
- **Testing**: Vitest contract tests with mock connections.
- **Target Platform**: Game servers.
- **Project Type**: Player subsystem.
- **Performance Goals**: Player state sync within one hundred milliseconds.
- **Constraints**: 512 human players per game instance.
- **Scale/Scope**: 512 concurrent human players.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/scale/human-players/
├── connect.ts            # Human connection (new)
├── spawn.ts              # Human spawn (new)
├── sync.ts               # Position sync (new)
├── broadcast.ts          # Action broadcasting (new)
├── disconnect.ts         # Human disconnect (new)
├── inventory.ts          # Player inventory (new)
├── stats.ts              # Player stats (new)
├── respawn.ts            # Human respawn (new)
├── list.ts               # Player listing (new)
├── kick.ts               # Player kick (new)
├── ban.ts                # Player ban (new)
├── count.ts              # Player count (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Human players must compile. Sync must be efficient for 512 players.

## Production caller chain

Entry: `src/game/scale/human-players/connect.ts`. Player manager handles connections.

## Cross-repo seams

None.
