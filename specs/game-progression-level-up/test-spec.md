# GAME-PROGRESSION-LEVELUP — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-PROGRESSION-LEVELUP-R001 | Unit | Exercise the behaviour of: Check level-up eligibility. | The case passes and the game state matches the row. | `tests/game/progression-level-up/check.test.ts::check_level_up_eligibility` (planned) |
| T-1002 | GAME-PROGRESSION-LEVELUP-R002 | Unit | Exercise the behaviour of: Grant level-up rewards. | The case passes and the game state matches the row. | `tests/game/progression-level-up/grant.test.ts::grant_level_up_rewards` (planned) |
| T-1003 | GAME-PROGRESSION-LEVELUP-R003 | Unit | Exercise the behaviour of: Apply level-up bonus. | The case passes and the game state matches the row. | `tests/game/progression-level-up/bonus.test.ts::apply_level_up_bonus` (planned) |
| T-1004 | GAME-PROGRESSION-LEVELUP-R004 | Unit | Exercise the behaviour of: Trigger level-up effect. | The case passes and the game state matches the row. | `tests/game/progression-level-up/effect.test.ts::trigger_level_up_effect` (planned) |
| T-1005 | GAME-PROGRESSION-LEVELUP-R005 | Unit | Exercise the behaviour of: Set XP requirement. | The case passes and the game state matches the row. | `tests/game/progression-level-up/requirement.test.ts::set_xp_requirement` (planned) |
