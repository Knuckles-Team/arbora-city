# GAME-DATA-MIGRATION — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-DATA-MIGRATION-R001 | Unit | Exercise the behaviour of: Detect data version. | The case passes and the game state matches the row. | `tests/game/data-migration/detect.test.ts::detect_data_version` (planned) |
| T-1002 | GAME-DATA-MIGRATION-R002 | Unit | Exercise the behaviour of: Apply a migration step. | The case passes and the game state matches the row. | `tests/game/data-migration/migrate.test.ts::apply_a_migration_step` (planned) |
| T-1003 | GAME-DATA-MIGRATION-R003 | Unit | Exercise the behaviour of: Roll back a migration. | The case passes and the game state matches the row. | `tests/game/data-migration/rollback.test.ts::roll_back_a_migration` (planned) |
| T-1004 | GAME-DATA-MIGRATION-R004 | Unit | Exercise the behaviour of: Validate migrated data. | The case passes and the game state matches the row. | `tests/game/data-migration/validate.test.ts::validate_migrated_data` (planned) |
| T-1005 | GAME-DATA-MIGRATION-R005 | Unit | Exercise the behaviour of: Generate migration scripts. | The case passes and the game state matches the row. | `tests/game/data-migration/generate.test.ts::generate_migration_scripts` (planned) |
| T-1006 | GAME-DATA-MIGRATION-R006 | Unit | Exercise the behaviour of: Preserve data on migration. | The case passes and the game state matches the row. | `tests/game/data-migration/preserve.test.ts::preserve_data_on_migration` (planned) |
