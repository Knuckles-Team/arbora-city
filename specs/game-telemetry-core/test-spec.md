# GAME-TELEMETRY-CORE — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-TELEMETRY-CORE-R001 | Unit | Exercise the behaviour of: Collect frame rate. | The case passes and the game state matches the row. | `tests/game/telemetry-core/framerate.test.ts::collect_frame_rate` (planned) |
| T-1002 | GAME-TELEMETRY-CORE-R002 | Unit | Exercise the behaviour of: Collect memory usage. | The case passes and the game state matches the row. | `tests/game/telemetry-core/memory.test.ts::collect_memory_usage` (planned) |
| T-1003 | GAME-TELEMETRY-CORE-R003 | Unit | Exercise the behaviour of: Collect network latency. | The case passes and the game state matches the row. | `tests/game/telemetry-core/latency.test.ts::collect_network_latency` (planned) |
| T-1004 | GAME-TELEMETRY-CORE-R004 | Unit | Exercise the behaviour of: Collect session duration. | The case passes and the game state matches the row. | `tests/game/telemetry-core/duration.test.ts::collect_session_duration` (planned) |
| T-1005 | GAME-TELEMETRY-CORE-R005 | Unit | Exercise the behaviour of: Report metrics. | The case passes and the game state matches the row. | `tests/game/telemetry-core/report.test.ts::report_metrics` (planned) |
| T-1006 | GAME-TELEMETRY-CORE-R006 | Unit | Exercise the behaviour of: Collect player actions. | The case passes and the game state matches the row. | `tests/game/telemetry-core/actions.test.ts::collect_player_actions` (planned) |
| T-1007 | GAME-TELEMETRY-CORE-R007 | Unit | Exercise the behaviour of: Generate report. | The case passes and the game state matches the row. | `tests/game/telemetry-core/generate.test.ts::generate_report` (planned) |
| T-1008 | GAME-TELEMETRY-CORE-R008 | Unit | Exercise the behaviour of: Export telemetry data. | The case passes and the game state matches the row. | `tests/game/telemetry-core/export.test.ts::export_telemetry_data` (planned) |
