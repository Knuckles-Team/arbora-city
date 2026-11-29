# GAME-DATA-VERSIONING — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-DATA-VERSIONING-R001 | Unit | Exercise the behaviour of: Record a version change. | The case passes and the game state matches the row. | `tests/game/data-versioning/record.test.ts::record_a_version_change` (planned) |
| T-1002 | GAME-DATA-VERSIONING-R002 | Unit | Exercise the behaviour of: Query changelog. | The case passes and the game state matches the row. | `tests/game/data-versioning/changelog.test.ts::query_changelog` (planned) |
| T-1003 | GAME-DATA-VERSIONING-R003 | Unit | Exercise the behaviour of: Rollback data to a version. | The case passes and the game state matches the row. | `tests/game/data-versioning/rollback.test.ts::rollback_data_to_a_version` (planned) |
| T-1004 | GAME-DATA-VERSIONING-R004 | Unit | Exercise the behaviour of: Compare two versions. | The case passes and the game state matches the row. | `tests/game/data-versioning/compare.test.ts::compare_two_versions` (planned) |
| T-1005 | GAME-DATA-VERSIONING-R005 | Unit | Exercise the behaviour of: Archive old versions. | The case passes and the game state matches the row. | `tests/game/data-versioning/archive.test.ts::archive_old_versions` (planned) |
| T-1006 | GAME-DATA-VERSIONING-R006 | Unit | Exercise the behaviour of: Tag a version. | The case passes and the game state matches the row. | `tests/game/data-versioning/tag.test.ts::tag_a_version` (planned) |
