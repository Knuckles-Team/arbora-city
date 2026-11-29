# GAME-NETWORKING-LATENCY — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-NETWORKING-LATENCY-R001 | Unit | Exercise the behaviour of: Predict client actions locally. | The case passes and the game state matches the row. | `tests/game/networking-latency/index.test.ts::predict_client_actions_locally` (planned) |
| T-1002 | GAME-NETWORKING-LATENCY-R002 | Unit | Exercise the behaviour of: Receive server state. | The case passes and the game state matches the row. | `tests/game/networking-latency/reconcile.test.ts::receive_server_state` (planned) |
| T-1003 | GAME-NETWORKING-LATENCY-R003 | Unit | Exercise the behaviour of: Reconcile client with server. | The case passes and the game state matches the row. | `tests/game/networking-latency/reconcile.test.ts::reconcile_client_with_server` (planned) |
| T-1004 | GAME-NETWORKING-LATENCY-R004 | Unit | Exercise the behaviour of: Rollback client state. | The case passes and the game state matches the row. | `tests/game/networking-latency/rollback.test.ts::rollback_client_state` (planned) |
| T-1005 | GAME-NETWORKING-LATENCY-R005 | Unit | Exercise the behaviour of: Replay client actions. | The case passes and the game state matches the row. | `tests/game/networking-latency/replay.test.ts::replay_client_actions` (planned) |
| T-1006 | GAME-NETWORKING-LATENCY-R006 | Unit | Exercise the behaviour of: Smooth interpolation. | The case passes and the game state matches the row. | `tests/game/networking-latency/interpolate.test.ts::smooth_interpolation` (planned) |
| T-1007 | GAME-NETWORKING-LATENCY-R007 | Unit | Exercise the behaviour of: Measure latency continuously. | The case passes and the game state matches the row. | `tests/game/networking-latency/measure.test.ts::measure_latency_continuously` (planned) |
| T-1008 | GAME-NETWORKING-LATENCY-R008 | Unit | Exercise the behaviour of: Adjust prediction window. | The case passes and the game state matches the row. | `tests/game/networking-latency/adjust.test.ts::adjust_prediction_window` (planned) |
