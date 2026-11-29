# GAME-DEPLOY-METRICS — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-DEPLOY-METRICS-R001 | Unit | Exercise the behaviour of: Collect CPU usage. | The case passes and the game state matches the row. | `tests/game/deploy-metrics/cpu.test.ts::collect_cpu_usage` (planned) |
| T-1002 | GAME-DEPLOY-METRICS-R002 | Unit | Exercise the behaviour of: Collect memory usage. | The case passes and the game state matches the row. | `tests/game/deploy-metrics/index.test.ts::collect_memory_usage` (planned) |
| T-1003 | GAME-DEPLOY-METRICS-R003 | Unit | Exercise the behaviour of: Collect player count. | The case passes and the game state matches the row. | `tests/game/deploy-metrics/index.test.ts::collect_player_count` (planned) |
| T-1004 | GAME-DEPLOY-METRICS-R004 | Unit | Exercise the behaviour of: Set alert threshold. | The case passes and the game state matches the row. | `tests/game/deploy-metrics/index.test.ts::set_alert_threshold` (planned) |
| T-1005 | GAME-DEPLOY-METRICS-R005 | Unit | Exercise the behaviour of: Trigger alert. | The case passes and the game state matches the row. | `tests/game/deploy-metrics/alert.test.ts::trigger_alert` (planned) |
| T-1006 | GAME-DEPLOY-METRICS-R006 | Unit | Exercise the behaviour of: Display metrics dashboard. | The case passes and the game state matches the row. | `tests/game/deploy-metrics/dashboard.test.ts::display_metrics_dashboard` (planned) |
