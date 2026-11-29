# GAME-CLOUD-SYNC — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-CLOUD-SYNC-R001 | Unit | Exercise the behaviour of: Trigger cloud sync. | The case passes and the game state matches the row. | `tests/game/cloud-sync/trigger.test.ts::trigger_cloud_sync` (planned) |
| T-1002 | GAME-CLOUD-SYNC-R002 | Unit | Exercise the behaviour of: Upload save data. | The case passes and the game state matches the row. | `tests/game/cloud-sync/upload.test.ts::upload_save_data` (planned) |
| T-1003 | GAME-CLOUD-SYNC-R003 | Unit | Exercise the behaviour of: Download save data. | The case passes and the game state matches the row. | `tests/game/cloud-sync/download.test.ts::download_save_data` (planned) |
| T-1004 | GAME-CLOUD-SYNC-R004 | Unit | Exercise the behaviour of: Resolve sync conflict. | The case passes and the game state matches the row. | `tests/game/cloud-sync/resolve.test.ts::resolve_sync_conflict` (planned) |
| T-1005 | GAME-CLOUD-SYNC-R005 | Unit | Exercise the behaviour of: Show sync progress. | The case passes and the game state matches the row. | `tests/game/cloud-sync/status.test.ts::show_sync_progress` (planned) |
