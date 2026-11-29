# GAME-SCALE-BUS — Requirements

Governing spec: [spec.md](spec.md).

| ID | Requirement | Acceptance |
|---|---|---|
| `GAME-SCALE-BUS-R001` | **Publish a message.** The game publishes a message to the message bus..
| `GAME-SCALE-BUS-R002` | **Subscribe to a topic.** The game subscribes to a message bus topic..
| `GAME-SCALE-BUS-R003` | **Receive a message.** The game receives a message from the message bus..
| `GAME-SCALE-BUS-R004` | **Route a message.** The game routes a message to the correct shard server..
| `GAME-SCALE-BUS-R005` | **Broadcast an event.** The game broadcasts an event to all shard servers..
| `GAME-SCALE-BUS-R006` | **Unsubscribe from a topic.** The game unsubscribes from a message bus topic..
| `GAME-SCALE-BUS-R007` | **Acknowledge a message.** The game acknowledges receipt of a message..
| `GAME-SCALE-BUS-R008` | **Handle bus failure.** The game handles message bus failures gracefully..
| `GAME-SCALE-BUS-R009` | **Message persistence.** The game persists messages for reliability..
| `GAME-SCALE-BUS-R010` | **Message ordering.** The game preserves message order within a topic..
