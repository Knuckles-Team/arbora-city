# GAME-PROGRESSION-RANK-DISPLAY — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-PROGRESSION-RANK-DISPLAY-R001 | Unit | Exercise the behaviour of: Render rank badge. | The case passes and the game state matches the row. | `tests/game/progression-rank-display/badge.test.ts::render_rank_badge` (planned) |
| T-1002 | GAME-PROGRESSION-RANK-DISPLAY-R002 | Unit | Exercise the behaviour of: Show rank progress. | The case passes and the game state matches the row. | `tests/game/progression-rank-display/progress.test.ts::show_rank_progress` (planned) |
| T-1003 | GAME-PROGRESSION-RANK-DISPLAY-R003 | Unit | Exercise the behaviour of: Display rank name. | The case passes and the game state matches the row. | `tests/game/progression-rank-display/name.test.ts::display_rank_name` (planned) |
