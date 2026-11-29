# GAME-SAVE-LOAD — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-SAVE-LOAD-R001 | Unit | Exercise the behaviour of: Create a save slot. | The case passes and the game state matches the row. | `tests/game/save-load/create.test.ts::create_a_save_slot` (planned) |
| T-1002 | GAME-SAVE-LOAD-R002 | Unit | Exercise the behaviour of: Save game. | The case passes and the game state matches the row. | `tests/game/save-load/save.test.ts::save_game` (planned) |
| T-1003 | GAME-SAVE-LOAD-R003 | Unit | Exercise the behaviour of: Load game. | The case passes and the game state matches the row. | `tests/game/save-load/load.test.ts::load_game` (planned) |
| T-1004 | GAME-SAVE-LOAD-R004 | Unit | Exercise the behaviour of: Delete a save. | The case passes and the game state matches the row. | `tests/game/save-load/delete.test.ts::delete_a_save` (planned) |
| T-1005 | GAME-SAVE-LOAD-R005 | Unit | Exercise the behaviour of: List save slots. | The case passes and the game state matches the row. | `tests/game/save-load/list.test.ts::list_save_slots` (planned) |
| T-1006 | GAME-SAVE-LOAD-R006 | Unit | Exercise the behaviour of: Verify save data. | The case passes and the game state matches the row. | `tests/game/save-load/verify.test.ts::verify_save_data` (planned) |
| T-1007 | GAME-SAVE-LOAD-R007 | Unit | Exercise the behaviour of: Version save data. | The case passes and the game state matches the row. | `tests/game/save-load/version.test.ts::version_save_data` (planned) |
| T-1008 | GAME-SAVE-LOAD-R008 | Unit | Exercise the behaviour of: Encrypt save data. | The case passes and the game state matches the row. | `tests/game/save-load/encrypt.test.ts::encrypt_save_data` (planned) |
