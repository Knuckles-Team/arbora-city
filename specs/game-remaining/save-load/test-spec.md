# GAME-SAVE-LOAD — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-SAVE-LOAD-R001 | Contract | Create slot. | Slot created. | `save-load/test-001.ts` |
| T-1002 | GAME-SAVE-LOAD-R002 | Contract | Save. | Game saved. | `save-load/test-002.ts` |
| T-1003 | GAME-SAVE-LOAD-R003 | Contract | Load. | Game loaded. | `save-load/test-003.ts` |
| T-1004 | GAME-SAVE-LOAD-R004 | Contract | Delete. | Save deleted. | `save-load/test-004.ts` |
| T-1005 | GAME-SAVE-LOAD-R005 | Contract | List. | Slots listed. | `save-load/test-005.ts` |
| T-1006 | GAME-SAVE-LOAD-R006 | Contract | Verify. | Data verified. | `save-load/test-006.ts` |
| T-1007 | GAME-SAVE-LOAD-R007 | Contract | Version. | Data versioned. | `save-load/test-007.ts` |
| T-1008 | GAME-SAVE-LOAD-R008 | Contract | Encrypt. | Data encrypted. | `save-load/test-008.ts` |
