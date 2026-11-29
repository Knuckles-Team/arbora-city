# GAME-SCALE-MONITORING — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-SCALE-MONITORING-R001 | Unit | Exercise the behaviour of: Collect CPU metrics. | The case passes and the game state matches the row. | `tests/game/scale-monitoring/cpu.test.ts::collect_cpu_metrics` (planned) |
| T-1002 | GAME-SCALE-MONITORING-R002 | Unit | Exercise the behaviour of: Collect memory metrics. | The case passes and the game state matches the row. | `tests/game/scale-monitoring/memory.test.ts::collect_memory_metrics` (planned) |
| T-1003 | GAME-SCALE-MONITORING-R003 | Unit | Exercise the behaviour of: Collect network metrics. | The case passes and the game state matches the row. | `tests/game/scale-monitoring/network.test.ts::collect_network_metrics` (planned) |
| T-1004 | GAME-SCALE-MONITORING-R004 | Unit | Exercise the behaviour of: Collect player metrics. | The case passes and the game state matches the row. | `tests/game/scale-monitoring/players.test.ts::collect_player_metrics` (planned) |
| T-1005 | GAME-SCALE-MONITORING-R005 | Unit | Exercise the behaviour of: Collect message bus metrics. | The case passes and the game state matches the row. | `tests/game/scale-monitoring/bus.test.ts::collect_message_bus_metrics` (planned) |
| T-1006 | GAME-SCALE-MONITORING-R006 | Unit | Exercise the behaviour of: Alert on threshold. | The case passes and the game state matches the row. | `tests/game/scale-monitoring/alert.test.ts::alert_on_threshold` (planned) |
| T-1007 | GAME-SCALE-MONITORING-R007 | Unit | Exercise the behaviour of: Auto-scale on load. | The case passes and the game state matches the row. | `tests/game/scale-monitoring/autoscale.test.ts::auto_scale_on_load` (planned) |
| T-1008 | GAME-SCALE-MONITORING-R008 | Unit | Exercise the behaviour of: Dashboard server health. | The case passes and the game state matches the row. | `tests/game/scale-monitoring/dashboard.test.ts::dashboard_server_health` (planned) |
| T-1009 | GAME-SCALE-MONITORING-R009 | Unit | Exercise the behaviour of: Log performance history. | The case passes and the game state matches the row. | `tests/game/scale-monitoring/history.test.ts::log_performance_history` (planned) |
| T-1010 | GAME-SCALE-MONITORING-R010 | Unit | Exercise the behaviour of: Generate performance report. | The case passes and the game state matches the row. | `tests/game/scale-monitoring/report.test.ts::generate_performance_report` (planned) |
