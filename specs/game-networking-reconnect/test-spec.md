# GAME-NETWORKING-RECONNECT — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-NETWORKING-RECONNECT-R001 | Unit | Exercise the behaviour of: Initiate reconnection. | The case passes and the game state matches the row. | `tests/game/networking-reconnect/index.test.ts::initiate_reconnection` (planned) |
| T-1002 | GAME-NETWORKING-RECONNECT-R002 | Unit | Exercise the behaviour of: Apply backoff. | The case passes and the game state matches the row. | `tests/game/networking-reconnect/backoff.test.ts::apply_backoff` (planned) |
| T-1003 | GAME-NETWORKING-RECONNECT-R003 | Unit | Exercise the behaviour of: Queue network events. | The case passes and the game state matches the row. | `tests/game/networking-reconnect/queue.test.ts::queue_network_events` (planned) |
| T-1004 | GAME-NETWORKING-RECONNECT-R004 | Unit | Exercise the behaviour of: Sync state on reconnect. | The case passes and the game state matches the row. | `tests/game/networking-reconnect/sync.test.ts::sync_state_on_reconnect` (planned) |
