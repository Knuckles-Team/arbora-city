# GAME-JOIN-AUTH — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-JOIN-AUTH-R001 | Unit | Exercise the behaviour of: Authenticate on join. | The case passes and the game state matches the row. | `tests/game/join-auth/validate.test.ts::authenticate_on_join` (planned) |
| T-1002 | GAME-JOIN-AUTH-R002 | Unit | Exercise the behaviour of: Rate-limit join attempts. | The case passes and the game state matches the row. | `tests/game/join-auth/join.test.ts::rate_limit_join_attempts` (planned) |
| T-1003 | GAME-JOIN-AUTH-R003 | Unit | Exercise the behaviour of: Validate a join token. | The case passes and the game state matches the row. | `tests/game/join-auth/rate-limit.test.ts::validate_a_join_token` (planned) |
| T-1004 | GAME-JOIN-AUTH-R004 | Unit | Exercise the behaviour of: Ban a player from joining. | The case passes and the game state matches the row. | `tests/game/join-auth/session.test.ts::ban_a_player_from_joining` (planned) |
| T-1005 | GAME-JOIN-AUTH-R005 | Unit | Exercise the behaviour of: Encrypt join traffic. | The case passes and the game state matches the row. | `tests/game/join-auth/encrypt.test.ts::encrypt_join_traffic` (planned) |
| T-1006 | GAME-JOIN-AUTH-R006 | Unit | Exercise the behaviour of: Verify server identity. | The case passes and the game state matches the row. | `tests/game/join-auth/verify.test.ts::verify_server_identity` (planned) |
| T-1007 | GAME-JOIN-AUTH-R007 | Unit | Exercise the behaviour of: Log join attempts. | The case passes and the game state matches the row. | `tests/game/join-auth/log.test.ts::log_join_attempts` (planned) |
| T-1008 | GAME-JOIN-AUTH-R008 | Unit | Exercise the behaviour of: Detect join spoofing. | The case passes and the game state matches the row. | `tests/game/join-auth/spoof.test.ts::detect_join_spoofing` (planned) |
