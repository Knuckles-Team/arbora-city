# GAME-SERVER-SCHEDULING — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-SERVER-SCHEDULING-R001 | Contract | Create a scheduled task. | Task is created and registered. | `server-scheduling/test-001.ts` |
| T-1002 | GAME-SERVER-SCHEDULING-R002 | Contract | Delete a task. | Task is removed. | `server-scheduling/test-002.ts` |
| T-1003 | GAME-SERVER-SCHEDULING-R003 | Contract | Edit a task. | Task updated. | `server-scheduling/test-003.ts` |
| T-1004 | GAME-SERVER-SCHEDULING-R004 | Contract | List tasks. | All tasks shown. | `server-scheduling/test-004.ts` |
| T-1005 | GAME-SERVER-SCHEDULING-R005 | Contract | Wait for trigger. | Task action executes. | `server-scheduling/test-005.ts` |
| T-1006 | GAME-SERVER-SCHEDULING-R006 | Contract | Pause a task. | Task is paused. | `server-scheduling/test-006.ts` |
| T-1007 | GAME-SERVER-SCHEDULING-R007 | Contract | Resume a task. | Task is active again. | `server-scheduling/test-007.ts` |
| T-1008 | GAME-SERVER-SCHEDULING-R008 | Contract | Check task history. | Execution history displayed. | `server-scheduling/test-008.ts` |
