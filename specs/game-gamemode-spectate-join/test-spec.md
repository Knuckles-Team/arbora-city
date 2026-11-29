# GAME-GAMEMODE-SPECTATE-JOIN — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-GAMEMODE-SPECTATE-JOIN-R001 | Unit | Exercise the behaviour of: Join as spectator. | The case passes and the game state matches the row. | `tests/game/gamemode-spectate-join/index.test.ts::join_as_spectator` (planned) |
| T-1002 | GAME-GAMEMODE-SPECTATE-JOIN-R002 | Unit | Exercise the behaviour of: Display spectator list. | The case passes and the game state matches the row. | `tests/game/gamemode-spectate-join/list.test.ts::display_spectator_list` (planned) |
| T-1003 | GAME-GAMEMODE-SPECTATE-JOIN-R003 | Unit | Exercise the behaviour of: Switch spectator target. | The case passes and the game state matches the row. | `tests/game/gamemode-spectate-join/switch.test.ts::switch_spectator_target` (planned) |
| T-1004 | GAME-GAMEMODE-SPECTATE-JOIN-R004 | Unit | Exercise the behaviour of: Free camera mode. | The case passes and the game state matches the row. | `tests/game/gamemode-spectate-join/free.test.ts::free_camera_mode` (planned) |
