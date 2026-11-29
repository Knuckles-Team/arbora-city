# GAME-PERSISTENCE — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-PERSISTENCE-R001 | Unit | Exercise the behaviour of: Save game data locally. | The case passes and the game state matches the row. | `tests/game/persistence/save.test.ts::save_game_data_locally` (planned) |
| T-1002 | GAME-PERSISTENCE-R002 | Unit | Exercise the behaviour of: Load game data locally. | The case passes and the game state matches the row. | `tests/game/persistence/load.test.ts::load_game_data_locally` (planned) |
| T-1003 | GAME-PERSISTENCE-R003 | Unit | Exercise the behaviour of: Version game data. | The case passes and the game state matches the row. | `tests/game/persistence/types.test.ts::version_game_data` (planned) |
| T-1004 | GAME-PERSISTENCE-R004 | Unit | Exercise the behaviour of: Backup save data. | The case passes and the game state matches the row. | `tests/game/persistence/backup.test.ts::backup_save_data` (planned) |
| T-1005 | GAME-PERSISTENCE-R005 | Unit | Exercise the behaviour of: Restore save data. | The case passes and the game state matches the row. | `tests/game/persistence/restore.test.ts::restore_save_data` (planned) |
| T-1006 | GAME-PERSISTENCE-R006 | Unit | Exercise the behaviour of: Delete save data. | The case passes and the game state matches the row. | `tests/game/persistence/delete.test.ts::delete_save_data` (planned) |
| T-1007 | GAME-PERSISTENCE-R007 | Unit | Exercise the behaviour of: List save files. | The case passes and the game state matches the row. | `tests/game/persistence/list.test.ts::list_save_files` (planned) |
| T-1008 | GAME-PERSISTENCE-R008 | Unit | Exercise the behaviour of: Validate save data. | The case passes and the game state matches the row. | `tests/game/persistence/types.test.ts::validate_save_data` (planned) |
