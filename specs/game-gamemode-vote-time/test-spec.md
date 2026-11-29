# GAME-GAMEMODE-VOTE-TIME — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-GAMEMODE-VOTE-TIME-R001 | Unit | Exercise the behaviour of: Initiate time vote. | The case passes and the game state matches the row. | `tests/game/gamemode-vote-time/index.test.ts::initiate_time_vote` (planned) |
| T-1002 | GAME-GAMEMODE-VOTE-TIME-R002 | Unit | Exercise the behaviour of: Display time options. | The case passes and the game state matches the row. | `tests/game/gamemode-vote-time/options.test.ts::display_time_options` (planned) |
| T-1003 | GAME-GAMEMODE-VOTE-TIME-R003 | Unit | Exercise the behaviour of: Update time limit. | The case passes and the game state matches the row. | `tests/game/gamemode-vote-time/index.test.ts::update_time_limit` (planned) |
