# GAME-DEPLOY-UPDATE — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-DEPLOY-UPDATE-R001 | Contract | Check. | Check completed. | `deploy-update/test-001.ts` |
| T-1002 | GAME-DEPLOY-UPDATE-R002 | Contract | Download. | Patch downloaded. | `deploy-update/test-002.ts` |
| T-1003 | GAME-DEPLOY-UPDATE-R003 | Contract | Apply. | Patch applied. | `deploy-update/test-003.ts` |
| T-1004 | GAME-DEPLOY-UPDATE-R004 | Contract | Verify. | Verified. | `deploy-update/test-004.ts` |
| T-1005 | GAME-DEPLOY-UPDATE-R005 | Contract | Rollback. | Rollback completed. | `deploy-update/test-005.ts` |
| T-1006 | GAME-DEPLOY-UPDATE-R006 | Contract | Schedule. | Scheduled. | `deploy-update/test-006.ts` |
