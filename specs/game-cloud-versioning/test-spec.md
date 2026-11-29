# GAME-CLOUD-VERSIONING — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-CLOUD-VERSIONING-R001 | Unit | Exercise the behaviour of: Version a save. | The case passes and the game state matches the row. | `tests/game/cloud-versioning/version.test.ts::version_a_save` (planned) |
| T-1002 | GAME-CLOUD-VERSIONING-R002 | Unit | Exercise the behaviour of: Rollback save. | The case passes and the game state matches the row. | `tests/game/cloud-versioning/rollback.test.ts::rollback_save` (planned) |
| T-1003 | GAME-CLOUD-VERSIONING-R003 | Unit | Exercise the behaviour of: Migrate save. | The case passes and the game state matches the row. | `tests/game/cloud-versioning/migrate.test.ts::migrate_save` (planned) |
| T-1004 | GAME-CLOUD-VERSIONING-R004 | Unit | Exercise the behaviour of: List save versions. | The case passes and the game state matches the row. | `tests/game/cloud-versioning/list.test.ts::list_save_versions` (planned) |
