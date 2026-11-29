# GAME-SERVER-PLAYERLIMIT — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Player limit system manages server capacity. The system handles player limit enforcement, waiting queue management, and full server notification to new players.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Server management. Networking.
- **Storage**: In-memory server state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web server.
- **Project Type**: Server subsystem.
- **Performance Goals**: Enforcement within one second.
- **Constraints**: Simple limit at MVP. No intelligent queue.
- **Scale/Scope**: Up to 1024 players.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/server/playerlimit/
├── enforce.ts            # Limit enforcement (new)
├── queue.ts              # Queue management (new)
├── notify.ts             # Full server notification (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Player limit must compile. Queue must work.

## Production caller chain

Entry: `src/game/server/playerlimit/enforce.ts`. Used by server management.

## Cross-repo seams

None.
