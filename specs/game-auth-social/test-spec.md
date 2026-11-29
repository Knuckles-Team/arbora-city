# GAME-AUTH-SOCIAL — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-AUTH-SOCIAL-R001 | Unit | Exercise the behaviour of: Initiate OAuth login. | The case passes and the game state matches the row. | `tests/game/auth-social/oauth.test.ts::initiate_oauth_login` (planned) |
| T-1002 | GAME-AUTH-SOCIAL-R002 | Unit | Exercise the behaviour of: Handle OAuth callback. | The case passes and the game state matches the row. | `tests/game/auth-social/callback.test.ts::handle_oauth_callback` (planned) |
| T-1003 | GAME-AUTH-SOCIAL-R003 | Unit | Exercise the behaviour of: Map player identity. | The case passes and the game state matches the row. | `tests/game/auth-social/mapping.test.ts::map_player_identity` (planned) |
| T-1004 | GAME-AUTH-SOCIAL-R004 | Unit | Exercise the behaviour of: Link an existing account. | The case passes and the game state matches the row. | `tests/game/auth-social/link.test.ts::link_an_existing_account` (planned) |
| T-1005 | GAME-AUTH-SOCIAL-R005 | Unit | Exercise the behaviour of: Disconnect an account. | The case passes and the game state matches the row. | `tests/game/auth-social/disconnect.test.ts::disconnect_an_account` (planned) |
| T-1006 | GAME-AUTH-SOCIAL-R006 | Unit | Exercise the behaviour of: List connected accounts. | The case passes and the game state matches the row. | `tests/game/auth-social/list.test.ts::list_connected_accounts` (planned) |
| T-1007 | GAME-AUTH-SOCIAL-R007 | Unit | Exercise the behaviour of: Validate OAuth provider. | The case passes and the game state matches the row. | `tests/game/auth-social/validate.test.ts::validate_oauth_provider` (planned) |
| T-1008 | GAME-AUTH-SOCIAL-R008 | Unit | Exercise the behaviour of: Handle OAuth error. | The case passes and the game state matches the row. | `tests/game/auth-social/error.test.ts::handle_oauth_error` (planned) |
