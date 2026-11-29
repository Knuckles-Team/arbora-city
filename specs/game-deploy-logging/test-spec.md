# GAME-DEPLOY-LOGGING — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-DEPLOY-LOGGING-R001 | Unit | Exercise the behaviour of: Write a log entry. | The case passes and the game state matches the row. | `tests/game/deploy-logging/index.test.ts::write_a_log_entry` (planned) |
| T-1002 | GAME-DEPLOY-LOGGING-R002 | Unit | Exercise the behaviour of: Set log level. | The case passes and the game state matches the row. | `tests/game/deploy-logging/index.test.ts::set_log_level` (planned) |
| T-1003 | GAME-DEPLOY-LOGGING-R003 | Unit | Exercise the behaviour of: Search logs. | The case passes and the game state matches the row. | `tests/game/deploy-logging/index.test.ts::search_logs` (planned) |
| T-1004 | GAME-DEPLOY-LOGGING-R004 | Unit | Exercise the behaviour of: Filter logs. | The case passes and the game state matches the row. | `tests/game/deploy-logging/filter.test.ts::filter_logs` (planned) |
| T-1005 | GAME-DEPLOY-LOGGING-R005 | Unit | Exercise the behaviour of: Export logs. | The case passes and the game state matches the row. | `tests/game/deploy-logging/export.test.ts::export_logs` (planned) |
| T-1006 | GAME-DEPLOY-LOGGING-R006 | Unit | Exercise the behaviour of: Clear old logs. | The case passes and the game state matches the row. | `tests/game/deploy-logging/clear.test.ts::clear_old_logs` (planned) |
