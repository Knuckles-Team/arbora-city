# GAME-JOIN-LOBBY — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-JOIN-LOBBY-R001 | Unit | Exercise the behaviour of: Create a game lobby. | The case passes and the game state matches the row. | `tests/game/join-lobby/create.test.ts::create_a_game_lobby` (planned) |
| T-1002 | GAME-JOIN-LOBBY-R002 | Unit | Exercise the behaviour of: Share a lobby code. | The case passes and the game state matches the row. | `tests/game/join-lobby/share.test.ts::share_a_lobby_code` (planned) |
| T-1003 | GAME-JOIN-LOBBY-R003 | Unit | Exercise the behaviour of: Share a lobby link. | The case passes and the game state matches the row. | `tests/game/join-lobby/share.test.ts::share_a_lobby_link` (planned) |
| T-1004 | GAME-JOIN-LOBBY-R004 | Unit | Exercise the behaviour of: Join by lobby code. | The case passes and the game state matches the row. | `tests/game/join-lobby/join.test.ts::join_by_lobby_code` (planned) |
| T-1005 | GAME-JOIN-LOBBY-R005 | Unit | Exercise the behaviour of: Join by lobby link. | The case passes and the game state matches the row. | `tests/game/join-lobby/join.test.ts::join_by_lobby_link` (planned) |
| T-1006 | GAME-JOIN-LOBBY-R006 | Unit | Exercise the behaviour of: Browse available lobbies. | The case passes and the game state matches the row. | `tests/game/join-lobby/browse.test.ts::browse_available_lobbies` (planned) |
| T-1007 | GAME-JOIN-LOBBY-R007 | Unit | Exercise the behaviour of: Update lobby settings. | The case passes and the game state matches the row. | `tests/game/join-lobby/update.test.ts::update_lobby_settings` (planned) |
| T-1008 | GAME-JOIN-LOBBY-R008 | Unit | Exercise the behaviour of: Set a lobby password. | The case passes and the game state matches the row. | `tests/game/join-lobby/password.test.ts::set_a_lobby_password` (planned) |
| T-1009 | GAME-JOIN-LOBBY-R009 | Unit | Exercise the behaviour of: Leave a lobby. | The case passes and the game state matches the row. | `tests/game/join-lobby/leave.test.ts::leave_a_lobby` (planned) |
| T-1010 | GAME-JOIN-LOBBY-R010 | Unit | Exercise the behaviour of: Destroy a lobby. | The case passes and the game state matches the row. | `tests/game/join-lobby/destroy.test.ts::destroy_a_lobby` (planned) |
