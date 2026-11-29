# GAME-NETWORKING — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-NETWORKING-R001 | Unit | Exercise the behaviour of: Establish a WebSocket connection. | The case passes and the game state matches the row. | `tests/game/networking/connection.test.ts::establish_a_websocket_connection` (planned) |
| T-1002 | GAME-NETWORKING-R002 | Unit | Exercise the behaviour of: Serialize a game message. | The case passes and the game state matches the row. | `tests/game/networking/serialize.test.ts::serialize_a_game_message` (planned) |
| T-1003 | GAME-NETWORKING-R003 | Unit | Exercise the behaviour of: Deserialize a received message. | The case passes and the game state matches the row. | `tests/game/networking/deserialize.test.ts::deserialize_a_received_message` (planned) |
| T-1004 | GAME-NETWORKING-R004 | Unit | Exercise the behaviour of: Send a reliable message. | The case passes and the game state matches the row. | `tests/game/networking/reliable.test.ts::send_a_reliable_message` (planned) |
| T-1005 | GAME-NETWORKING-R005 | Unit | Exercise the behaviour of: Send an unreliable message. | The case passes and the game state matches the row. | `tests/game/networking/unreliable.test.ts::send_an_unreliable_message` (planned) |
| T-1006 | GAME-NETWORKING-R006 | Unit | Exercise the behaviour of: Handle message ordering. | The case passes and the game state matches the row. | `tests/game/networking/ordering.test.ts::handle_message_ordering` (planned) |
| T-1007 | GAME-NETWORKING-R007 | Unit | Exercise the behaviour of: Detect packet loss. | The case passes and the game state matches the row. | `tests/game/networking/loss.test.ts::detect_packet_loss` (planned) |
| T-1008 | GAME-NETWORKING-R008 | Unit | Exercise the behaviour of: Retransmit lost messages. | The case passes and the game state matches the row. | `tests/game/networking/retransmit.test.ts::retransmit_lost_messages` (planned) |
| T-1009 | GAME-NETWORKING-R009 | Unit | Exercise the behaviour of: Compress game messages. | The case passes and the game state matches the row. | `tests/game/networking/compress.test.ts::compress_game_messages` (planned) |
| T-1010 | GAME-NETWORKING-R010 | Unit | Exercise the behaviour of: Disconnect gracefully. | The case passes and the game state matches the row. | `tests/game/networking/disconnect.test.ts::disconnect_gracefully` (planned) |
