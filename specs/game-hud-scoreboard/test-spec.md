# GAME-HUD-SCOREBOARD — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-HUD-SCOREBOARD-R001 | Unit | Exercise the behaviour of: Toggle scoreboard. | The case passes and the game state matches the row. | `tests/game/hud-objectives/test-001.test.ts::Display objective text renders objective text` |
| T-1002 | GAME-HUD-SCOREBOARD-R002 | Unit | Exercise the behaviour of: Display player stats. | The case passes and the game state matches the row. | `tests/game/hud-scoreboard/stats.test.ts::display_player_stats` (planned) |
| T-1003 | GAME-HUD-SCOREBOARD-R003 | Unit | Exercise the behaviour of: Sort scoreboard. | The case passes and the game state matches the row. | `tests/game/hud-scoreboard/sort.test.ts::sort_scoreboard` (planned) |
| T-1004 | GAME-HUD-SCOREBOARD-R004 | Unit | Exercise the behaviour of: Display team scores. | The case passes and the game state matches the row. | `tests/game/hud-scoreboard/team.test.ts::display_team_scores` (planned) |
