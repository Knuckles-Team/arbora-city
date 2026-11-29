# GAME-NETWORKING-RECONNECT — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Reconnection system manages reconnection after disconnect. The system handles reconnection retry, exponential backoff, reconnection queue, and state sync on reconnect.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Connection state. Networking latency.
- **Storage**: In-memory reconnection state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web server.
- **Project Type**: Networking subsystem.
- **Performance Goals**: Retry within one second.
- **Constraints**: Simple backoff at MVP. No adaptive timing.
- **Scale/Scope**: All disconnected players reconnected.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/networking/reconnect/
├── initiate.ts           # Initiation (new)
├── backoff.ts            # Backoff (new)
├── queue.ts              # Event queue (new)
├── sync.ts               # State sync (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Reconnection must compile. Sync must be accurate.

## Production caller chain

Entry: `src/game/networking/reconnect/initiate.ts`. Used by connection state.

## Cross-repo seams

None.
