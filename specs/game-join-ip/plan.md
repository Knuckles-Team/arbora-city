# GAME-JOIN-IP — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

IP join system enables direct connection to game servers by IP address, like classic COD4 PC. Players enter an IP and port to connect. The system handles NAT punch-through, port forwarding, and server list by IP.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Networking module. Authentication.
- **Storage**: In-memory connection state.
- **Testing**: Vitest contract tests with network mock.
- **Target Platform**: Web browser with WebSocket or WebRTC.
- **Project Type**: Join subsystem.
- **Performance Goals**: IP connect within five seconds.
- **Constraints**: Direct IP is the primary join method. Lobby system optional.
- **Scale/Scope**: Unlimited IP connections.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/join/ip/
├── enter.ts              # IP entry (new)
├── connect.ts            # IP connect (new)
├── validate.ts           # IP validation (new)
├── punch.ts              # NAT punch-through (new)
├── recent.ts             # Recent IPs (new)
├── import.ts             # Server list import (new)
├── saved.ts              # Saved IP connect (new)
├── remove.ts             # Saved IP removal (new)
├── timeout.ts            # Connection timeout (new)
├── error.ts              # IP error handling (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

IP join must compile. NAT punch-through must work for common NAT types.

## Production caller chain

Entry: `src/game/join/ip/connect.ts`. Player enters IP, system connects.

## Cross-repo seams

None.
