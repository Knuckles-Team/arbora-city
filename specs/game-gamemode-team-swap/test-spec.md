# GAME-GAMEMODE-TEAM-SWAP — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-GAMEMODE-TEAM-SWAP-R001 | Unit | Exercise the behaviour of: Request team swap. | The case passes and the game state matches the row. | `tests/game/gamemode-team-swap/index.test.ts::request_team_swap` (planned) |
| T-1002 | GAME-GAMEMODE-TEAM-SWAP-R002 | Unit | Exercise the behaviour of: Rebalance teams. | The case passes and the game state matches the row. | `tests/game/gamemode-team-swap/rebalance.test.ts::rebalance_teams` (planned) |
| T-1003 | GAME-GAMEMODE-TEAM-SWAP-R003 | Unit | Exercise the behaviour of: Confirm team swap. | The case passes and the game state matches the row. | `tests/game/gamemode-team-swap/confirm.test.ts::confirm_team_swap` (planned) |
| T-1004 | GAME-GAMEMODE-TEAM-SWAP-R004 | Unit | Exercise the behaviour of: Reset player position. | The case passes and the game state matches the row. | `tests/game/gamemode-team-swap/index.test.ts::reset_player_position` (planned) |
