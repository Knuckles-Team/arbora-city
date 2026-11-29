# GAME-AUTH — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-AUTH-R001 | Unit | Exercise the behaviour of: Authenticate a player. | The case passes and the game state matches the row. | `tests/game/auth/auth.test.ts::authenticate_a_player` (planned) |
| T-1002 | GAME-AUTH-R002 | Unit | Exercise the behaviour of: Register a new account. | The case passes and the game state matches the row. | `tests/game/auth/index.test.ts::register_a_new_account` (planned) |
| T-1003 | GAME-AUTH-R003 | Unit | Exercise the behaviour of: Refresh a session token. | The case passes and the game state matches the row. | `tests/game/auth/index.test.ts::refresh_a_session_token` (planned) |
| T-1004 | GAME-AUTH-R004 | Unit | Exercise the behaviour of: Revoke a session token. | The case passes and the game state matches the row. | `tests/game/auth/index.test.ts::revoke_a_session_token` (planned) |
| T-1005 | GAME-AUTH-R005 | Unit | Exercise the behaviour of: Validate a session token. | The case passes and the game state matches the row. | `tests/game/auth/index.test.ts::validate_a_session_token` (planned) |
| T-1006 | GAME-AUTH-R006 | Unit | Exercise the behaviour of: Handle login failure. | The case passes and the game state matches the row. | `tests/game/auth/error.test.ts::handle_login_failure` (planned) |
| T-1007 | GAME-AUTH-R007 | Unit | Exercise the behaviour of: Enforce password policy. | The case passes and the game state matches the row. | `tests/game/auth/index.test.ts::enforce_password_policy` (planned) |
| T-1008 | GAME-AUTH-R008 | Unit | Exercise the behaviour of: Change a player password. | The case passes and the game state matches the row. | `tests/game/auth/change.test.ts::change_a_player_password` (planned) |
