# GAME-ANTICHEAT-CORE — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-ANTICHEAT-CORE-R001 | Unit | Exercise the behaviour of: Validate player input. | The case passes and the game state matches the row. | `tests/game/anticheat-core/validate.test.ts::validate_player_input` (planned) |
| T-1002 | GAME-ANTICHEAT-CORE-R002 | Unit | Exercise the behaviour of: Check movement speed. | The case passes and the game state matches the row. | `tests/game/anticheat-core/speed.test.ts::check_movement_speed` (planned) |
| T-1003 | GAME-ANTICHEAT-CORE-R003 | Unit | Exercise the behaviour of: Check hit timing. | The case passes and the game state matches the row. | `tests/game/anticheat-core/hit.test.ts::check_hit_timing` (planned) |
| T-1004 | GAME-ANTICHEAT-CORE-R004 | Unit | Exercise the behaviour of: Log suspicious behavior. | The case passes and the game state matches the row. | `tests/game/anticheat-core/log.test.ts::log_suspicious_behavior` (planned) |
| T-1005 | GAME-ANTICHEAT-CORE-R005 | Unit | Exercise the behaviour of: Issue a warning. | The case passes and the game state matches the row. | `tests/game/anticheat-core/warn.test.ts::issue_a_warning` (planned) |
| T-1006 | GAME-ANTICHEAT-CORE-R006 | Unit | Exercise the behaviour of: Ban a cheater. | The case passes and the game state matches the row. | `tests/game/anticheat-core/ban.test.ts::ban_a_cheater` (planned) |
