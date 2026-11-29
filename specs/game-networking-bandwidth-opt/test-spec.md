# GAME-NETWORKING-BW-OPT — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-NETWORKING-BW-OPT-R001 | Unit | Exercise the behaviour of: Compress a message. | The case passes and the game state matches the row. | `tests/game/networking-bandwidth-opt/compress.test.ts::compress_a_message` (planned) |
| T-1002 | GAME-NETWORKING-BW-OPT-R002 | Unit | Exercise the behaviour of: Send delta update. | The case passes and the game state matches the row. | `tests/game/networking-bandwidth-opt/delta.test.ts::send_delta_update` (planned) |
| T-1003 | GAME-NETWORKING-BW-OPT-R003 | Unit | Exercise the behaviour of: Batch messages. | The case passes and the game state matches the row. | `tests/game/networking-bandwidth-opt/batch.test.ts::batch_messages` (planned) |
| T-1004 | GAME-NETWORKING-BW-OPT-R004 | Unit | Exercise the behaviour of: Throttle bandwidth. | The case passes and the game state matches the row. | `tests/game/networking-bandwidth-opt/throttle.test.ts::throttle_bandwidth` (planned) |
| T-1005 | GAME-NETWORKING-BW-OPT-R005 | Unit | Exercise the behaviour of: Prioritize messages. | The case passes and the game state matches the row. | `tests/game/networking-bandwidth-opt/priority.test.ts::prioritize_messages` (planned) |
