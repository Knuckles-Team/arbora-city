# GAME-CLOUD-STORAGE — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-CLOUD-STORAGE-R001 | Unit | Exercise the behaviour of: Upload save data to cloud. | The case passes and the game state matches the row. | `tests/game/cloud-storage/upload.test.ts::upload_save_data_to_cloud` (planned) |
| T-1002 | GAME-CLOUD-STORAGE-R002 | Unit | Exercise the behaviour of: Download save data from cloud. | The case passes and the game state matches the row. | `tests/game/cloud-storage/download.test.ts::download_save_data_from_cloud` (planned) |
| T-1003 | GAME-CLOUD-STORAGE-R003 | Unit | Exercise the behaviour of: Sync save data bidirectionally. | The case passes and the game state matches the row. | `tests/game/cloud-storage/sync.test.ts::sync_save_data_bidirectionally` (planned) |
| T-1004 | GAME-CLOUD-STORAGE-R004 | Unit | Exercise the behaviour of: Resolve sync conflicts. | The case passes and the game state matches the row. | `tests/game/cloud-storage/conflict.test.ts::resolve_sync_conflicts` (planned) |
| T-1005 | GAME-CLOUD-STORAGE-R005 | Unit | Exercise the behaviour of: Queue sync operations. | The case passes and the game state matches the row. | `tests/game/cloud-storage/queue.test.ts::queue_sync_operations` (planned) |
| T-1006 | GAME-CLOUD-STORAGE-R006 | Unit | Exercise the behaviour of: Track sync status. | The case passes and the game state matches the row. | `tests/game/cloud-storage/status.test.ts::track_sync_status` (planned) |
| T-1007 | GAME-CLOUD-STORAGE-R007 | Unit | Exercise the behaviour of: Version cloud data. | The case passes and the game state matches the row. | `tests/game/cloud-storage/version.test.ts::version_cloud_data` (planned) |
| T-1008 | GAME-CLOUD-STORAGE-R008 | Unit | Exercise the behaviour of: Delete cloud data. | The case passes and the game state matches the row. | `tests/game/cloud-storage/delete.test.ts::delete_cloud_data` (planned) |
