# GAME-PROGRESSION-DAILY — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-PROGRESSION-DAILY-R001 | Unit | Exercise the behaviour of: Generate daily challenges. | The case passes and the game state matches the row. | `tests/game/progression-daily/generate.test.ts::generate_daily_challenges` (planned) |
| T-1002 | GAME-PROGRESSION-DAILY-R002 | Unit | Exercise the behaviour of: Track daily challenge progress. | The case passes and the game state matches the row. | `tests/game/progression-daily/track.test.ts::track_daily_challenge_progress` (planned) |
| T-1003 | GAME-PROGRESSION-DAILY-R003 | Unit | Exercise the behaviour of: Complete a daily challenge. | The case passes and the game state matches the row. | `tests/game/progression-daily/complete.test.ts::complete_a_daily_challenge` (planned) |
| T-1004 | GAME-PROGRESSION-DAILY-R004 | Unit | Exercise the behaviour of: Grant daily login reward. | The case passes and the game state matches the row. | `tests/game/progression-daily/login.test.ts::grant_daily_login_reward` (planned) |
| T-1005 | GAME-PROGRESSION-DAILY-R005 | Unit | Exercise the behaviour of: Reset daily challenges. | The case passes and the game state matches the row. | `tests/game/progression-daily/reset.test.ts::reset_daily_challenges` (planned) |
| T-1006 | GAME-PROGRESSION-DAILY-R006 | Unit | Exercise the behaviour of: Show daily challenges on HUD. | The case passes and the game state matches the row. | `tests/game/progression-daily/hud.test.ts::show_daily_challenges_on_hud` (planned) |
