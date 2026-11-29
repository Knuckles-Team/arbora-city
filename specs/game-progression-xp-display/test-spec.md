# GAME-PROGRESSION-XP-DISPLAY — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-PROGRESSION-XP-DISPLAY-R001 | Unit | Exercise the behaviour of: Render XP bar. | The case passes and the game state matches the row. | `tests/game/progression-xp-display/bar.test.ts::render_xp_bar` (planned) |
| T-1002 | GAME-PROGRESSION-XP-DISPLAY-R002 | Unit | Exercise the behaviour of: Show XP gain notification. | The case passes and the game state matches the row. | `tests/game/progression-xp-display/gain.test.ts::show_xp_gain_notification` (planned) |
| T-1003 | GAME-PROGRESSION-XP-DISPLAY-R003 | Unit | Exercise the behaviour of: Show level-up effect. | The case passes and the game state matches the row. | `tests/game/progression-xp-display/levelup.test.ts::show_level_up_effect` (planned) |
| T-1004 | GAME-PROGRESSION-XP-DISPLAY-R004 | Unit | Exercise the behaviour of: Display XP percentage. | The case passes and the game state matches the row. | `tests/game/progression-xp-display/percentage.test.ts::display_xp_percentage` (planned) |
| T-1005 | GAME-PROGRESSION-XP-DISPLAY-R005 | Unit | Exercise the behaviour of: Display XP total. | The case passes and the game state matches the row. | `tests/game/progression-xp-display/total.test.ts::display_xp_total` (planned) |
