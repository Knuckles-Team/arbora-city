# GAME-BUILDING-UNDO-REDO — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-BUILDING-UNDO-REDO-R001 | Contract | System initialized. | Record build actions. | `game-building-undo-redo/test-001.ts` |
| T-1002 | GAME-BUILDING-UNDO-REDO-R002 | Contract | System initialized. | Undo last action. | `game-building-undo-redo/test-002.ts` |
| T-1003 | GAME-BUILDING-UNDO-REDO-R003 | Contract | System initialized. | Redo previously undone action. | `game-building-undo-redo/test-003.ts` |
| T-1004 | GAME-BUILDING-UNDO-REDO-R004 | Contract | System initialized. | Maintain unlimited history. | `game-building-undo-redo/test-004.ts` |
