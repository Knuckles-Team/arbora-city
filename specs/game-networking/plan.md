# GAME-NETWORKING — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Core network protocol defines message types, serialization, and reliable delivery. The system supports WebSocket communication with message framing and acknowledgment.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: WebSocket implementation.
- **Storage**: In-memory message queues. Persistent message logs.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser with WebSocket support.
- **Project Type**: Networking subsystem.
- **Performance Goals**: Messages delivered within one hundred milliseconds.
- **Constraints**: No external networking library at MVP. Native WebSocket only.
- **Scale/Scope**: Up to one thousand concurrent connections.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/networking/
├── connection.ts         # Connection init (new)
├── serialize.ts          # Message serialization (new)
├── deserialize.ts        # Message deserialization (new)
├── reliable.ts           # Reliable delivery (new)
├── unreliable.ts         # Unreliable delivery (new)
├── ordering.ts           # Sequence ordering (new)
├── loss.ts               # Loss detection (new)
├── retransmit.ts         # Retransmission (new)
├── compress.ts           # Message compression (new)
├── disconnect.ts         # Graceful close (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Networking code must compile. Serialization must handle all message types.

## Production caller chain

Entry: `src/game/networking/connection.ts`. Called from multiplayer system.

## Cross-repo seams

None.
