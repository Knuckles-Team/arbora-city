# GAME-SERVER-RESTART — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-SERVER-RESTART-R001 | Unit | Exercise the behaviour of: Execute server restart. | The case passes and the game state matches the row. | `tests/game/server-restart/countdown.test.ts::execute_server_restart` (planned) |
| T-1002 | GAME-SERVER-RESTART-R002 | Unit | Exercise the behaviour of: Show restart countdown. | The case passes and the game state matches the row. | `tests/game/server-restart/countdown.test.ts::show_restart_countdown` (planned) |
| T-1003 | GAME-SERVER-RESTART-R003 | Unit | Exercise the behaviour of: Save state before restart. | The case passes and the game state matches the row. | `tests/game/server-restart/countdown.test.ts::save_state_before_restart` (planned) |
