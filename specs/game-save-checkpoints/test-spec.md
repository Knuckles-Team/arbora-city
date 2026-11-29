# GAME-SAVE-CHECKPOINTS — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-SAVE-CHECKPOINTS-R001 | Unit | Exercise the behaviour of: Create a checkpoint. | The case passes and the game state matches the row. | `tests/game/save-checkpoints/create.test.ts::create_a_checkpoint` (planned) |
| T-1002 | GAME-SAVE-CHECKPOINTS-R002 | Unit | Exercise the behaviour of: Load a checkpoint. | The case passes and the game state matches the row. | `tests/game/save-checkpoints/load.test.ts::load_a_checkpoint` (planned) |
| T-1003 | GAME-SAVE-CHECKPOINTS-R003 | Unit | Exercise the behaviour of: Show checkpoint marker. | The case passes and the game state matches the row. | `tests/game/save-checkpoints/marker.test.ts::show_checkpoint_marker` (planned) |
| T-1004 | GAME-SAVE-CHECKPOINTS-R004 | Unit | Exercise the behaviour of: Auto-checkpoint. | The case passes and the game state matches the row. | `tests/game/save-checkpoints/auto.test.ts::auto_checkpoint` (planned) |
