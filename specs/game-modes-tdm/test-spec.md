# GAME-MODES-TDM — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-MODES-TDM-R001 | Unit | Exercise the behaviour of: Start TDM mode. | The case passes and the game state matches the row. | `tests/game/modes-tdm/index.test.ts::start_tdm_mode` (planned) |
| T-1002 | GAME-MODES-TDM-R002 | Unit | Exercise the behaviour of: Assign teams. | The case passes and the game state matches the row. | `tests/game/modes-tdm/assign.test.ts::assign_teams` (planned) |
| T-1003 | GAME-MODES-TDM-R003 | Unit | Exercise the behaviour of: Track team kills. | The case passes and the game state matches the row. | `tests/game/modes-tdm/kills.test.ts::track_team_kills` (planned) |
| T-1004 | GAME-MODES-TDM-R004 | Unit | Exercise the behaviour of: Show team scores. | The case passes and the game state matches the row. | `tests/game/modes-tdm/scores.test.ts::show_team_scores` (planned) |
| T-1005 | GAME-MODES-TDM-R005 | Unit | Exercise the behaviour of: Team spawn points. | The case passes and the game state matches the row. | `tests/game/modes-tdm/spawn.test.ts::team_spawn_points` (planned) |
| T-1006 | GAME-MODES-TDM-R006 | Unit | Exercise the behaviour of: Team chat. | The case passes and the game state matches the row. | `tests/game/modes-tdm/chat.test.ts::team_chat` (planned) |
| T-1007 | GAME-MODES-TDM-R007 | Unit | Exercise the behaviour of: End TDM match. | The case passes and the game state matches the row. | `tests/game/modes-tdm/end.test.ts::end_tdm_match` (planned) |
| T-1008 | GAME-MODES-TDM-R008 | Unit | Exercise the behaviour of: Show TDM scoreboard. | The case passes and the game state matches the row. | `tests/game/modes-tdm/index.test.ts::show_tdm_scoreboard` (planned) |
