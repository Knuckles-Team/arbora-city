# GAME-NETWORKING-BANDWIDTH — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-NETWORKING-BANDWIDTH-R001 | Unit | Exercise the behaviour of: Apply delta encoding. | The case passes and the game state matches the row. | `tests/game/networking-bandwidth/delta.test.ts::apply_delta_encoding` (planned) |
| T-1002 | GAME-NETWORKING-BANDWIDTH-R002 | Unit | Exercise the behaviour of: Compress a message. | The case passes and the game state matches the row. | `tests/game/networking-bandwidth/compress.test.ts::compress_a_message` (planned) |
| T-1003 | GAME-NETWORKING-BANDWIDTH-R003 | Unit | Exercise the behaviour of: Decompress a message. | The case passes and the game state matches the row. | `tests/game/networking-bandwidth/decompress.test.ts::decompress_a_message` (planned) |
| T-1004 | GAME-NETWORKING-BANDWIDTH-R004 | Unit | Exercise the behaviour of: Throttle bandwidth usage. | The case passes and the game state matches the row. | `tests/game/networking-bandwidth/throttle.test.ts::throttle_bandwidth_usage` (planned) |
| T-1005 | GAME-NETWORKING-BANDWIDTH-R005 | Unit | Exercise the behaviour of: Prioritize critical messages. | The case passes and the game state matches the row. | `tests/game/networking-bandwidth/priority.test.ts::prioritize_critical_messages` (planned) |
| T-1006 | GAME-NETWORKING-BANDWIDTH-R006 | Unit | Exercise the behaviour of: Quantize floating-point values. | The case passes and the game state matches the row. | `tests/game/networking-bandwidth/quantize.test.ts::quantize_floating_point_values` (planned) |
| T-1007 | GAME-NETWORKING-BANDWIDTH-R007 | Unit | Exercise the behaviour of: Batch small messages. | The case passes and the game state matches the row. | `tests/game/networking-bandwidth/batch.test.ts::batch_small_messages` (planned) |
| T-1008 | GAME-NETWORKING-BANDWIDTH-R008 | Unit | Exercise the behaviour of: Monitor bandwidth usage. | The case passes and the game state matches the row. | `tests/game/networking-bandwidth/monitor.test.ts::monitor_bandwidth_usage` (planned) |
