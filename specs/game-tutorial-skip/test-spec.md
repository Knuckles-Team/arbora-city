# GAME-TUTORIAL-SKIP — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-TUTORIAL-SKIP-R001 | Unit | Exercise the behaviour of: Display skip option. | The case passes and the game state matches the row. | `tests/game/tutorial-skip/display.test.ts::display_skip_option` (planned) |
| T-1002 | GAME-TUTORIAL-SKIP-R002 | Unit | Exercise the behaviour of: Persist tutorial skip. | The case passes and the game state matches the row. | `tests/game/tutorial-skip/persist.test.ts::persist_tutorial_skip` (planned) |
| T-1003 | GAME-TUTORIAL-SKIP-R003 | Unit | Exercise the behaviour of: Restart tutorial. | The case passes and the game state matches the row. | `tests/game/tutorial-skip/index.test.ts::restart_tutorial` (planned) |
