# GAME-ANTICHEAT-SERVER — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-ANTICHEAT-SERVER-R001 | Unit | Exercise the behaviour of: Validate position server-side. | The case passes and the game state matches the row. | `tests/game/anticheat-serverside/position.test.ts::validate_position_server_side` (planned) |
| T-1002 | GAME-ANTICHEAT-SERVER-R002 | Unit | Exercise the behaviour of: Validate damage server-side. | The case passes and the game state matches the row. | `tests/game/anticheat-serverside/damage.test.ts::validate_damage_server_side` (planned) |
| T-1003 | GAME-ANTICHEAT-SERVER-R003 | Unit | Exercise the behaviour of: Verify client state. | The case passes and the game state matches the row. | `tests/game/anticheat-serverside/verify.test.ts::verify_client_state` (planned) |
| T-1004 | GAME-ANTICHEAT-SERVER-R004 | Unit | Exercise the behaviour of: Kick invalid client. | The case passes and the game state matches the row. | `tests/game/anticheat-serverside/kick.test.ts::kick_invalid_client` (planned) |
