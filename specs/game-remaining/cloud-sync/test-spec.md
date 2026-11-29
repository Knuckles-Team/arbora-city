# GAME-CLOUD-SYNC — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-CLOUD-SYNC-R001 | Contract | Trigger. | Sync triggered. | `cloud-sync/test-001.ts` |
| T-1002 | GAME-CLOUD-SYNC-R002 | Contract | Upload. | Data uploaded. | `cloud-sync/test-002.ts` |
| T-1003 | GAME-CLOUD-SYNC-R003 | Contract | Download. | Data downloaded. | `cloud-sync/test-003.ts` |
| T-1004 | GAME-CLOUD-SYNC-R004 | Contract | Resolve. | Conflict resolved. | `cloud-sync/test-004.ts` |
| T-1005 | GAME-CLOUD-SYNC-R005 | Contract | Show. | Progress shown. | `cloud-sync/test-005.ts` |
