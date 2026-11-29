# GAME-UI-DEATH — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-UI-DEATH-R001 | Unit | Exercise the behaviour of: Show death screen. | The case passes and the game state matches the row. | `tests/game/ui-death-screen/index.test.ts::show_death_screen` (planned) |
| T-1002 | GAME-UI-DEATH-R002 | Unit | Exercise the behaviour of: Display death stats. | The case passes and the game state matches the row. | `tests/game/ui-death-screen/index.test.ts::display_death_stats` (planned) |
| T-1003 | GAME-UI-DEATH-R003 | Unit | Exercise the behaviour of: Offer respawn. | The case passes and the game state matches the row. | `tests/game/ui-death-screen/index.test.ts::offer_respawn` (planned) |
| T-1004 | GAME-UI-DEATH-R004 | Unit | Exercise the behaviour of: Offer load checkpoint. | The case passes and the game state matches the row. | `tests/game/ui-death-screen/checkpoint.test.ts::offer_load_checkpoint` (planned) |
| T-1005 | GAME-UI-DEATH-R005 | Unit | Exercise the behaviour of: Offer quit. | The case passes and the game state matches the row. | `tests/game/ui-death-screen/index.test.ts::offer_quit` (planned) |
