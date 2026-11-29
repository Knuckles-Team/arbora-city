# GAME-ECONOMY-REWARDS — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-ECONOMY-REWARDS-R001 | Unit | Exercise the behaviour of: Define a reward table. | The case passes and the game state matches the row. | `tests/game/economy-rewards/define.test.ts::define_a_reward_table` (planned) |
| T-1002 | GAME-ECONOMY-REWARDS-R002 | Unit | Exercise the behaviour of: Roll a reward. | The case passes and the game state matches the row. | `tests/game/economy-rewards/roll.test.ts::roll_a_reward` (planned) |
| T-1003 | GAME-ECONOMY-REWARDS-R003 | Unit | Exercise the behaviour of: Grant currency reward. | The case passes and the game state matches the row. | `tests/game/economy-rewards/currency.test.ts::grant_currency_reward` (planned) |
| T-1004 | GAME-ECONOMY-REWARDS-R004 | Unit | Exercise the behaviour of: Grant item reward. | The case passes and the game state matches the row. | `tests/game/economy-rewards/item.test.ts::grant_item_reward` (planned) |
| T-1005 | GAME-ECONOMY-REWARDS-R005 | Unit | Exercise the behaviour of: Grant XP reward. | The case passes and the game state matches the row. | `tests/game/economy-rewards/xp.test.ts::grant_xp_reward` (planned) |
| T-1006 | GAME-ECONOMY-REWARDS-R006 | Unit | Exercise the behaviour of: Display reward summary. | The case passes and the game state matches the row. | `tests/game/economy-rewards/display.test.ts::display_reward_summary` (planned) |
| T-1007 | GAME-ECONOMY-REWARDS-R007 | Unit | Exercise the behaviour of: Apply daily bonus. | The case passes and the game state matches the row. | `tests/game/economy-rewards/daily.test.ts::apply_daily_bonus` (planned) |
| T-1008 | GAME-ECONOMY-REWARDS-R008 | Unit | Exercise the behaviour of: Claim a reward. | The case passes and the game state matches the row. | `tests/game/economy-rewards/claim.test.ts::claim_a_reward` (planned) |
