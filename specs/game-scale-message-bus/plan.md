# GAME-SCALE-BUS — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Message bus is the communication backbone of the server mesh. It routes messages between servers, broadcasts events, and synchronizes game state. The system uses an efficient publish-subscribe model with at-least-once delivery.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Scale architecture.
- **Storage**: In-memory message queue.
- **Testing**: Vitest contract tests with mock bus.
- **Target Platform**: Game servers.
- **Project Type**: Messaging subsystem.
- **Performance Goals**: Message delivery within fifty milliseconds.
- **Constraints**: In-process message bus at MVP. Redis optional later.
- **Scale/Scope**: Unlimited messages per second.

## Project Structure

```
src/scale/bus/
├── publish.ts            # Message publish (new)
├── subscribe.ts          # Topic subscription (new)
├── receive.ts            # Message receive (new)
├── route.ts              # Message routing (new)
├── broadcast.ts          # Event broadcast (new)
├── unsubscribe.ts        # Unsubscription (new)
├── ack.ts                # Message acknowledgment (new)
├── failover.ts           # Bus failure (new)
├── persist.ts            # Message persistence (new)
├── ordering.ts           # Message ordering (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Message bus must compile. Delivery within fifty milliseconds.

## Production caller chain

Entry: `src/scale/bus/publish.ts`. All inter-server communication goes through the bus.

## Cross-repo seams

None.
