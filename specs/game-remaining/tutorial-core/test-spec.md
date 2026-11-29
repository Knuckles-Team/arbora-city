# GAME-TUTORIAL-CORE — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-TUTORIAL-CORE-R001 | Contract | Start tutorial. | Tutorial started. | `tutorial-core/test-001.ts` |
| T-1002 | GAME-TUTORIAL-CORE-R002 | Contract | Show step. | Step displayed. | `tutorial-core/test-002.ts` |
| T-1003 | GAME-TUTORIAL-CORE-R003 | Contract | Advance. | Next step shown. | `tutorial-core/test-003.ts` |
| T-1004 | GAME-TUTORIAL-CORE-R004 | Contract | Skip tutorial. | Tutorial skipped. | `tutorial-core/test-004.ts` |
| T-1005 | GAME-TUTORIAL-CORE-R005 | Contract | Complete. | Tutorial marked complete. | `tutorial-core/test-005.ts` |
| T-1006 | GAME-TUTORIAL-CORE-R006 | Contract | Track progress. | Progress tracked. | `tutorial-core/test-006.ts` |
| T-1007 | GAME-TUTORIAL-CORE-R007 | Contract | Repeat step. | Step replayed. | `tutorial-core/test-007.ts` |
| T-1008 | GAME-TUTORIAL-CORE-R008 | Contract | Perform action. | Tutorial triggered. | `tutorial-core/test-008.ts` |
