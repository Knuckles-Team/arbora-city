# GAME-NETWORKING-CONNECTION — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Connection state system manages network connections. The system handles connection state tracking, connection events, reconnection logic, and connection quality estimation.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Networking core. Multiplayer sessions.
- **Storage**: In-memory connection state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web server.
- **Project Type**: Networking subsystem.
- **Performance Goals**: Event response within one second.
- **Constraints**: Simple state at MVP. No complex recovery.
- **Scale/Scope**: All connections tracked.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/networking/connection/
├── state.ts              # State (new)
├── lost.ts               # Lost (new)
├── restored.ts           # Restored (new)
├── reconnect.ts          # Reconnection (new)
├── quality.ts            # Quality estimation (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Connection must compile. State must be accurate.

## Production caller chain

Entry: `src/game/networking/connection/state.ts`. Used by networking.

## Cross-repo seams

None.
