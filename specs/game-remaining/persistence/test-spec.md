# GAME-PERSISTENCE — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-PERSISTENCE-R001 | Contract | Save game data. | Data persisted to IndexedDB. | `persistence/test-001.ts` |
| T-1002 | GAME-PERSISTENCE-R002 | Contract | Load game data. | Data loaded from IndexedDB. | `persistence/test-002.ts` |
| T-1003 | GAME-PERSISTENCE-R003 | Contract | Load wrong version. | Migration or error handling triggered. | `persistence/test-003.ts` |
| T-1004 | GAME-PERSISTENCE-R004 | Contract | Create backup. | Backup file created. | `persistence/test-004.ts` |
| T-1005 | GAME-PERSISTENCE-R005 | Contract | Restore from backup. | Data restored to backup state. | `persistence/test-005.ts` |
| T-1006 | GAME-PERSISTENCE-R006 | Contract | Delete save data. | Data removed from storage. | `persistence/test-006.ts` |
| T-1007 | GAME-PERSISTENCE-R007 | Contract | List saves. | Save files listed. | `persistence/test-007.ts` |
| T-1008 | GAME-PERSISTENCE-R008 | Contract | Load data. | Data validated as intact. | `persistence/test-008.ts` |
