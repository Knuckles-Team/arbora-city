# GAME-SCALE-BUS — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-SCALE-BUS-R001 | Unit | Exercise the behaviour of: Publish a message. | The case passes and the game state matches the row. | `tests/game/scale-message-bus/bus.test.ts::publish_a_message` (planned) |
| T-1002 | GAME-SCALE-BUS-R002 | Unit | Exercise the behaviour of: Subscribe to a topic. | The case passes and the game state matches the row. | `tests/game/scale-message-bus/bus.test.ts::subscribe_to_a_topic` (planned) |
| T-1003 | GAME-SCALE-BUS-R003 | Unit | Exercise the behaviour of: Receive a message. | The case passes and the game state matches the row. | `tests/game/scale-message-bus/bus.test.ts::receive_a_message` (planned) |
| T-1004 | GAME-SCALE-BUS-R004 | Unit | Exercise the behaviour of: Route a message. | The case passes and the game state matches the row. | `tests/game/scale-message-bus/bus.test.ts::route_a_message` (planned) |
| T-1005 | GAME-SCALE-BUS-R005 | Unit | Exercise the behaviour of: Broadcast an event. | The case passes and the game state matches the row. | `tests/game/scale-message-bus/bus.test.ts::broadcast_an_event` (planned) |
| T-1006 | GAME-SCALE-BUS-R006 | Unit | Exercise the behaviour of: Unsubscribe from a topic. | The case passes and the game state matches the row. | `tests/game/scale-message-bus/bus.test.ts::unsubscribe_from_a_topic` (planned) |
| T-1007 | GAME-SCALE-BUS-R007 | Unit | Exercise the behaviour of: Acknowledge a message. | The case passes and the game state matches the row. | `tests/game/scale-message-bus/bus.test.ts::acknowledge_a_message` (planned) |
| T-1008 | GAME-SCALE-BUS-R008 | Unit | Exercise the behaviour of: Handle bus failure. | The case passes and the game state matches the row. | `tests/game/scale-message-bus/bus.test.ts::handle_bus_failure` (planned) |
| T-1009 | GAME-SCALE-BUS-R009 | Unit | Exercise the behaviour of: Message persistence. | The case passes and the game state matches the row. | `tests/game/scale-message-bus/persist.test.ts::message_persistence` (planned) |
| T-1010 | GAME-SCALE-BUS-R010 | Unit | Exercise the behaviour of: Message ordering. | The case passes and the game state matches the row. | `tests/game/scale-message-bus/ordering.test.ts::message_ordering` (planned) |
