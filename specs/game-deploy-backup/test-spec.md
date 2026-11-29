# GAME-DEPLOY-BACKUP — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-DEPLOY-BACKUP-R001 | Contract | Schedule. | Backup scheduled. | `deploy-backup/test-001.ts` |
| T-1002 | GAME-DEPLOY-BACKUP-R002 | Contract | Execute. | Backup executed. | `deploy-backup/test-002.ts` |
| T-1003 | GAME-DEPLOY-BACKUP-R003 | Contract | Store. | Backup stored. | `deploy-backup/test-003.ts` |
| T-1004 | GAME-DEPLOY-BACKUP-R004 | Contract | Restore. | Data restored. | `deploy-backup/test-004.ts` |
| T-1005 | GAME-DEPLOY-BACKUP-R005 | Contract | List. | Backups listed. | `deploy-backup/test-005.ts` |
| T-1006 | GAME-DEPLOY-BACKUP-R006 | Contract | Delete. | Backup deleted. | `deploy-backup/test-006.ts` |
