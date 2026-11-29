# GAME-CLOUD-STORAGE — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-CLOUD-STORAGE-R001 | Contract | Upload save data. | Data uploaded to cloud. | `cloud-storage/test-001.ts` |
| T-1002 | GAME-CLOUD-STORAGE-R002 | Contract | Download save data. | Data downloaded from cloud. | `cloud-storage/test-002.ts` |
| T-1003 | GAME-CLOUD-STORAGE-R003 | Contract | Trigger sync. | Local and cloud data synchronized. | `cloud-storage/test-003.ts` |
| T-1004 | GAME-CLOUD-STORAGE-R004 | Contract | Detect conflict. | Conflict resolved automatically or by player. | `cloud-storage/test-004.ts` |
| T-1005 | GAME-CLOUD-STORAGE-R005 | Contract | Queue a sync. | Operation queued for later processing. | `cloud-storage/test-005.ts` |
| T-1006 | GAME-CLOUD-STORAGE-R006 | Contract | Query sync status. | Sync status displayed. | `cloud-storage/test-006.ts` |
| T-1007 | GAME-CLOUD-STORAGE-R007 | Contract | Upload data. | Cloud version tracked. | `cloud-storage/test-007.ts` |
| T-1008 | GAME-CLOUD-STORAGE-R008 | Contract | Delete cloud data. | Data removed from cloud. | `cloud-storage/test-008.ts` |
