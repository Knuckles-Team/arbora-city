# GAME-SAVE-AUTOBACKUP — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-SAVE-AUTOBACKUP-R001 | Contract | Save. | Backup created. | `save-autobackup/test-001.ts` |
| T-1002 | GAME-SAVE-AUTOBACKUP-R002 | Contract | Schedule. | Backup scheduled. | `save-autobackup/test-002.ts` |
| T-1003 | GAME-SAVE-AUTOBACKUP-R003 | Contract | Enforce. | Old backups removed. | `save-autobackup/test-003.ts` |
