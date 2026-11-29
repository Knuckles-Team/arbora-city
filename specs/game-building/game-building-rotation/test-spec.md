# GAME-BUILDING-ROTATION — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-BUILDING-ROTATION-R001 | Contract | System initialized. | Rotate piece 90 degrees. | `game-building-rotation/test-001.ts` |
| T-1002 | GAME-BUILDING-ROTATION-R002 | Contract | System initialized. | Flip piece horizontally. | `game-building-rotation/test-002.ts` |
| T-1003 | GAME-BUILDING-ROTATION-R003 | Contract | System initialized. | Flip piece vertically. | `game-building-rotation/test-003.ts` |
| T-1004 | GAME-BUILDING-ROTATION-R004 | Contract | System initialized. | Resize piece. | `game-building-rotation/test-004.ts` |
| T-1005 | GAME-BUILDING-ROTATION-R005 | Contract | System initialized. | Rotate free-form. | `game-building-rotation/test-005.ts` |
