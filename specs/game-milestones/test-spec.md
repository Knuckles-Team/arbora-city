# GAME-MILESTONES — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-MILESTONES-R001 | Unit | Exercise the behaviour of: Create a daily challenge. | The case passes and the game state matches the row. | `tests/game/milestones/daily.test.ts::create_a_daily_challenge` (planned) |
| T-1002 | GAME-MILESTONES-R002 | Unit | Exercise the behaviour of: Track challenge progress. | The case passes and the game state matches the row. | `tests/game/milestones/progress.test.ts::track_challenge_progress` (planned) |
| T-1003 | GAME-MILESTONES-R003 | Unit | Exercise the behaviour of: Complete a challenge. | The case passes and the game state matches the row. | `tests/game/milestones/complete.test.ts::complete_a_challenge` (planned) |
| T-1004 | GAME-MILESTONES-R004 | Unit | Exercise the behaviour of: Claim a challenge reward. | The case passes and the game state matches the row. | `tests/game/milestones/reward.test.ts::claim_a_challenge_reward` (planned) |
| T-1005 | GAME-MILESTONES-R005 | Unit | Exercise the behaviour of: Create a seasonal challenge. | The case passes and the game state matches the row. | `tests/game/milestones/seasonal.test.ts::create_a_seasonal_challenge` (planned) |
| T-1006 | GAME-MILESTONES-R006 | Unit | Exercise the behaviour of: Reset daily challenges. | The case passes and the game state matches the row. | `tests/game/milestones/reset.test.ts::reset_daily_challenges` (planned) |
| T-1007 | GAME-MILESTONES-R007 | Unit | Exercise the behaviour of: Display active challenges. | The case passes and the game state matches the row. | `tests/game/milestones/display.test.ts::display_active_challenges` (planned) |
| T-1008 | GAME-MILESTONES-R008 | Unit | Exercise the behaviour of: Show challenge history. | The case passes and the game state matches the row. | `tests/game/milestones/history.test.ts::show_challenge_history` (planned) |
