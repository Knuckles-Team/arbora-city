# GAME-DATA-MIGRATION — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-DATA-MIGRATION-R001 | Contract | Read save file. | Data version identified. | `data-migration/test-001.ts` |
| T-1002 | GAME-DATA-MIGRATION-R002 | Contract | Apply migration v1 to v2. | Data migrated to v2. | `data-migration/test-002.ts` |
| T-1003 | GAME-DATA-MIGRATION-R003 | Contract | Migration fails. | Data rolled back to original version. | `data-migration/test-003.ts` |
| T-1004 | GAME-DATA-MIGRATION-R004 | Contract | Validate migrated data. | Data validated as intact. | `data-migration/test-004.ts` |
| T-1005 | GAME-DATA-MIGRATION-R005 | Contract | Generate script v1 to v5. | Migration script generated. | `data-migration/test-005.ts` |
| T-1006 | GAME-DATA-MIGRATION-R006 | Contract | Run migration. | All original data preserved. | `data-migration/test-006.ts` |
