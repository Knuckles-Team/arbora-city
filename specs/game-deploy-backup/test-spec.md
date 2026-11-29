# GAME-DEPLOY-BACKUP — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-DEPLOY-BACKUP-R001 | Unit | Exercise the behaviour of: Schedule a backup. | The case passes and the game state matches the row. | `tests/game/deploy-backup/index.test.ts::schedule_a_backup` (planned) |
| T-1002 | GAME-DEPLOY-BACKUP-R002 | Unit | Exercise the behaviour of: Execute a backup. | The case passes and the game state matches the row. | `tests/game/deploy-backup/execute.test.ts::execute_a_backup` (planned) |
| T-1003 | GAME-DEPLOY-BACKUP-R003 | Unit | Exercise the behaviour of: Store a backup. | The case passes and the game state matches the row. | `tests/game/deploy-backup/index.test.ts::store_a_backup` (planned) |
| T-1004 | GAME-DEPLOY-BACKUP-R004 | Unit | Exercise the behaviour of: Restore a backup. | The case passes and the game state matches the row. | `tests/game/deploy-backup/index.test.ts::restore_a_backup` (planned) |
| T-1005 | GAME-DEPLOY-BACKUP-R005 | Unit | Exercise the behaviour of: List backups. | The case passes and the game state matches the row. | `tests/game/deploy-backup/index.test.ts::list_backups` (planned) |
| T-1006 | GAME-DEPLOY-BACKUP-R006 | Unit | Exercise the behaviour of: Delete a backup. | The case passes and the game state matches the row. | `tests/game/deploy-backup/delete.test.ts::delete_a_backup` (planned) |
