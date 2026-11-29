# GAME-STAR-SYSTEM-ORBIT — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-STAR-SYSTEM-ORBIT-R001 | Contract | System initialized. | Generate star-system-orbit data. | `game-star-system-orbit/test-001.ts` |
| T-1002 | GAME-STAR-SYSTEM-ORBIT-R002 | Contract | System initialized. | Validate output. | `game-star-system-orbit/test-002.ts` |
| T-1003 | GAME-STAR-SYSTEM-ORBIT-R003 | Contract | System initialized. | Store on system. | `game-star-system-orbit/test-003.ts` |
| T-1004 | GAME-STAR-SYSTEM-ORBIT-R004 | Contract | System initialized. | Expose API. | `game-star-system-orbit/test-004.ts` |
| T-1005 | GAME-STAR-SYSTEM-ORBIT-R005 | Contract | System initialized. | Handle errors. | `game-star-system-orbit/test-005.ts` |
