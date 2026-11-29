# GAME-PROGRESSION — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-PROGRESSION-R001 | Unit | Exercise the behaviour of: Award experience points. | The case passes and the game state matches the row. | `tests/game/progression/award.test.ts::award_experience_points` (planned) |
| T-1002 | GAME-PROGRESSION-R002 | Unit | Exercise the behaviour of: Calculate player level. | The case passes and the game state matches the row. | `tests/game/progression/calculate.test.ts::calculate_player_level` (planned) |
| T-1003 | GAME-PROGRESSION-R003 | Unit | Exercise the behaviour of: Trigger a level-up. | The case passes and the game state matches the row. | `tests/game/progression/levelup.test.ts::trigger_a_level_up` (planned) |
| T-1004 | GAME-PROGRESSION-R004 | Unit | Exercise the behaviour of: Show progression progress. | The case passes and the game state matches the row. | `tests/game/progression/progress.test.ts::show_progression_progress` (planned) |
| T-1005 | GAME-PROGRESSION-R005 | Unit | Exercise the behaviour of: Define level requirements. | The case passes and the game state matches the row. | `tests/game/progression/requirements.test.ts::define_level_requirements` (planned) |
| T-1006 | GAME-PROGRESSION-R006 | Unit | Exercise the behaviour of: Grant level rewards. | The case passes and the game state matches the row. | `tests/game/progression/rewards.test.ts::grant_level_rewards` (planned) |
| T-1007 | GAME-PROGRESSION-R007 | Unit | Exercise the behaviour of: Display level history. | The case passes and the game state matches the row. | `tests/game/progression/history.test.ts::display_level_history` (planned) |
| T-1008 | GAME-PROGRESSION-R008 | Unit | Exercise the behaviour of: Reset progression. | The case passes and the game state matches the row. | `tests/game/progression/reset.test.ts::reset_progression` (planned) |
