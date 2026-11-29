# GAME-NETWORKING — Requirements

Governing spec: [spec.md](spec.md).

| ID | Requirement | Acceptance |
|---|---|---|
| `GAME-NETWORKING-R001` | **Establish a WebSocket connection.** The game establishes a WebSocket connection to the game server..
| `GAME-NETWORKING-R002` | **Serialize a game message.** The game serializes a game state message for network transmission..
| `GAME-NETWORKING-R003` | **Deserialize a received message.** The game deserializes a received binary message into a game state object..
| `GAME-NETWORKING-R004` | **Send a reliable message.** The game sends a message with acknowledgment and retransmission on loss..
| `GAME-NETWORKING-R005` | **Send an unreliable message.** The game sends a message without acknowledgment for low-latency data..
| `GAME-NETWORKING-R006` | **Handle message ordering.** The game orders received messages by sequence number..
| `GAME-NETWORKING-R007` | **Detect packet loss.** The game detects packet loss based on missing sequence numbers..
| `GAME-NETWORKING-R008` | **Retransmit lost messages.** The game retransmits acknowledged messages that were lost..
| `GAME-NETWORKING-R009` | **Compress game messages.** The game compresses game messages to reduce bandwidth usage..
| `GAME-NETWORKING-R010` | **Disconnect gracefully.** The game closes a WebSocket connection with a graceful close frame..
