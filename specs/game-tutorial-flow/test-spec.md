# GAME-TUTORIAL-FLOW — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-TUTORIAL-FLOW-R001 | Unit | Exercise the behaviour of: Define tutorial step. | The case passes and the game state matches the row. | `tests/game/tutorial-flow/define.test.ts::define_tutorial_step` (planned) |
| T-1002 | GAME-TUTORIAL-FLOW-R002 | Unit | Exercise the behaviour of: Progress tutorial step. | The case passes and the game state matches the row. | `tests/game/tutorial-flow/progress.test.ts::progress_tutorial_step` (planned) |
| T-1003 | GAME-TUTORIAL-FLOW-R003 | Unit | Exercise the behaviour of: Branch tutorial. | The case passes and the game state matches the row. | `tests/game/tutorial-flow/branch.test.ts::branch_tutorial` (planned) |
