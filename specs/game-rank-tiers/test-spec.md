# GAME-RANK-TIERS — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-RANK-TIERS-R001 | Unit | Exercise the behaviour of: Define a rank tier. | The case passes and the game state matches the row. | `tests/game/rank-tiers/define.test.ts::define_a_rank_tier` (planned) |
| T-1002 | GAME-RANK-TIERS-R002 | Unit | Exercise the behaviour of: Place a player in a rank. | The case passes and the game state matches the row. | `tests/game/rank-tiers/place.test.ts::place_a_player_in_a_rank` (planned) |
| T-1003 | GAME-RANK-TIERS-R003 | Unit | Exercise the behaviour of: Advance a rank tier. | The case passes and the game state matches the row. | `tests/game/rank-tiers/advance.test.ts::advance_a_rank_tier` (planned) |
| T-1004 | GAME-RANK-TIERS-R004 | Unit | Exercise the behaviour of: Decay a rank tier. | The case passes and the game state matches the row. | `tests/game/rank-tiers/decay.test.ts::decay_a_rank_tier` (planned) |
| T-1005 | GAME-RANK-TIERS-R005 | Unit | Exercise the behaviour of: Display current rank. | The case passes and the game state matches the row. | `tests/game/rank-tiers/display.test.ts::display_current_rank` (planned) |
| T-1006 | GAME-RANK-TIERS-R006 | Unit | Exercise the behaviour of: Calculate MMR change. | The case passes and the game state matches the row. | `tests/game/rank-tiers/mmr.test.ts::calculate_mmr_change` (planned) |
| T-1007 | GAME-RANK-TIERS-R007 | Unit | Exercise the behaviour of: Show rank progress. | The case passes and the game state matches the row. | `tests/game/rank-tiers/progress.test.ts::show_rank_progress` (planned) |
| T-1008 | GAME-RANK-TIERS-R008 | Unit | Exercise the behaviour of: Reset ranked standings. | The case passes and the game state matches the row. | `tests/game/rank-tiers/reset.test.ts::reset_ranked_standings` (planned) |
