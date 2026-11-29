# GAME-DEPLOY-SELFHOST — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-DEPLOY-SELFHOST-R001 | Contract | Generate compose. | Docker Compose file created. | `deploy-selfhost/test-001.ts` |
| T-1002 | GAME-DEPLOY-SELFHOST-R002 | Contract | Start server. | Server started locally. | `deploy-selfhost/test-002.ts` |
| T-1003 | GAME-DEPLOY-SELFHOST-R003 | Contract | Stop server. | Server stopped. | `deploy-selfhost/test-003.ts` |
| T-1004 | GAME-DEPLOY-SELFHOST-R004 | Contract | Update server. | Server updated. | `deploy-selfhost/test-004.ts` |
| T-1005 | GAME-DEPLOY-SELFHOST-R005 | Contract | Configure server. | Configuration applied. | `deploy-selfhost/test-005.ts` |
| T-1006 | GAME-DEPLOY-SELFHOST-R006 | Contract | Check health. | Health reported. | `deploy-selfhost/test-006.ts` |
| T-1007 | GAME-DEPLOY-SELFHOST-R007 | Contract | View logs. | Logs displayed. | `deploy-selfhost/test-007.ts` |
| T-1008 | GAME-DEPLOY-SELFHOST-R008 | Contract | Backup data. | Backup created. | `deploy-selfhost/test-008.ts` |
