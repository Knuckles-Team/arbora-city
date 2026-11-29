# GAME-MISSIONS — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-MISSIONS-R001 | Unit | Exercise the behaviour of: Create a mission. | The case passes and the game state matches the row. | `tests/game/missions/create.test.ts::create_a_mission` (planned) |
| T-1002 | GAME-MISSIONS-R002 | Unit | Exercise the behaviour of: Accept a mission. | The case passes and the game state matches the row. | `tests/game/missions/accept.test.ts::accept_a_mission` (planned) |
| T-1003 | GAME-MISSIONS-R003 | Unit | Exercise the behaviour of: Track mission objectives. | The case passes and the game state matches the row. | `tests/game/missions/track.test.ts::track_mission_objectives` (planned) |
| T-1004 | GAME-MISSIONS-R004 | Unit | Exercise the behaviour of: Complete a mission. | The case passes and the game state matches the row. | `tests/game/missions/complete.test.ts::complete_a_mission` (planned) |
| T-1005 | GAME-MISSIONS-R005 | Unit | Exercise the behaviour of: Grant mission rewards. | The case passes and the game state matches the row. | `tests/game/missions/reward.test.ts::grant_mission_rewards` (planned) |
| T-1006 | GAME-MISSIONS-R006 | Unit | Exercise the behaviour of: Display mission status. | The case passes and the game state matches the row. | `tests/game/missions/status.test.ts::display_mission_status` (planned) |
| T-1007 | GAME-MISSIONS-R007 | Unit | Exercise the behaviour of: Fail a mission. | The case passes and the game state matches the row. | `tests/game/missions/fail.test.ts::fail_a_mission` (planned) |
| T-1008 | GAME-MISSIONS-R008 | Unit | Exercise the behaviour of: List available missions. | The case passes and the game state matches the row. | `tests/game/missions/index.test.ts::list_available_missions` (planned) |
