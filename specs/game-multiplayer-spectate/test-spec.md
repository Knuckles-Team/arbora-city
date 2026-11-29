# GAME-MULTIPLAYER-SPECTATE — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-MULTIPLAYER-SPECTATE-R001 | Unit | Exercise the behaviour of: Enter spectate mode. | The case passes and the game state matches the row. | `tests/game/multiplayer-spectate/enter.test.ts::enter_spectate_mode` (planned) |
| T-1002 | GAME-MULTIPLAYER-SPECTATE-R002 | Unit | Exercise the behaviour of: Switch spectate target. | The case passes and the game state matches the row. | `tests/game/multiplayer-spectate/switch.test.ts::switch_spectate_target` (planned) |
| T-1003 | GAME-MULTIPLAYER-SPECTATE-R003 | Unit | Exercise the behaviour of: Free camera. | The case passes and the game state matches the row. | `tests/game/multiplayer-spectate/free.test.ts::free_camera` (planned) |
| T-1004 | GAME-MULTIPLAYER-SPECTATE-R004 | Unit | Exercise the behaviour of: Show spectator list. | The case passes and the game state matches the row. | `tests/game/multiplayer-spectate/list.test.ts::show_spectator_list` (planned) |
| T-1005 | GAME-MULTIPLAYER-SPECTATE-R005 | Unit | Exercise the behaviour of: Follow player. | The case passes and the game state matches the row. | `tests/game/multiplayer-spectate/follow.test.ts::follow_player` (planned) |
