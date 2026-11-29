# GAME-TUTORIAL-CORE — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-TUTORIAL-CORE-R001 | Unit | Exercise the behaviour of: Start the tutorial. | The case passes and the game state matches the row. | `tests/game/tutorial-core/index.test.ts::start_the_tutorial` (planned) |
| T-1002 | GAME-TUTORIAL-CORE-R002 | Unit | Exercise the behaviour of: Show tutorial step. | The case passes and the game state matches the row. | `tests/game/tutorial-core/show.test.ts::show_tutorial_step` (planned) |
| T-1003 | GAME-TUTORIAL-CORE-R003 | Unit | Exercise the behaviour of: Advance tutorial step. | The case passes and the game state matches the row. | `tests/game/tutorial-core/advance.test.ts::advance_tutorial_step` (planned) |
| T-1004 | GAME-TUTORIAL-CORE-R004 | Unit | Exercise the behaviour of: Skip tutorial. | The case passes and the game state matches the row. | `tests/game/tutorial-core/skip.test.ts::skip_tutorial` (planned) |
| T-1005 | GAME-TUTORIAL-CORE-R005 | Unit | Exercise the behaviour of: Complete tutorial. | The case passes and the game state matches the row. | `tests/game/tutorial-core/complete.test.ts::complete_tutorial` (planned) |
| T-1006 | GAME-TUTORIAL-CORE-R006 | Unit | Exercise the behaviour of: Track tutorial progress. | The case passes and the game state matches the row. | `tests/game/tutorial-core/track.test.ts::track_tutorial_progress` (planned) |
| T-1007 | GAME-TUTORIAL-CORE-R007 | Unit | Exercise the behaviour of: Repeat a tutorial step. | The case passes and the game state matches the row. | `tests/game/tutorial-core/repeat.test.ts::repeat_a_tutorial_step` (planned) |
| T-1008 | GAME-TUTORIAL-CORE-R008 | Unit | Exercise the behaviour of: Trigger tutorial by action. | The case passes and the game state matches the row. | `tests/game/tutorial-core/action.test.ts::trigger_tutorial_by_action` (planned) |
