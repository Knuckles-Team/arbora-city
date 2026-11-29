# GAME-ENVIRONMENT-SEASONS — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-ENVIRONMENT-SEASONS-R001 | Contract | Set spring. | Spring active. | `environment-seasons/test-001.ts` |
| T-1002 | GAME-ENVIRONMENT-SEASONS-R002 | Contract | Set summer. | Summer active. | `environment-seasons/test-002.ts` |
| T-1003 | GAME-ENVIRONMENT-SEASONS-R003 | Contract | Set autumn. | Autumn active. | `environment-seasons/test-003.ts` |
| T-1004 | GAME-ENVIRONMENT-SEASONS-R004 | Contract | Set winter. | Winter active. | `environment-seasons/test-004.ts` |
| T-1005 | GAME-ENVIRONMENT-SEASONS-R005 | Contract | Transition. | Season transitions. | `environment-seasons/test-005.ts` |
| T-1006 | GAME-ENVIRONMENT-SEASONS-R006 | Contract | Change foliage. | Foliage changed. | `environment-seasons/test-006.ts` |
| T-1007 | GAME-ENVIRONMENT-SEASONS-R007 | Contract | Season active. | Gameplay modified. | `environment-seasons/test-007.ts` |
