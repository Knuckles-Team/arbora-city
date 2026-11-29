# GAME-BUILDING-CORE — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-BUILDING-CORE-R001 | Contract | System initialized. | Place piece on grid. | `game-building-core/test-001.ts` |
| T-1002 | GAME-BUILDING-CORE-R002 | Contract | System initialized. | Snap to connection points. | `game-building-core/test-002.ts` |
| T-1003 | GAME-BUILDING-CORE-R003 | Contract | System initialized. | Validate structural support. | `game-building-core/test-003.ts` |
| T-1004 | GAME-BUILDING-CORE-R004 | Contract | System initialized. | Prevent piece clipping. | `game-building-core/test-004.ts` |
| T-1005 | GAME-BUILDING-CORE-R005 | Contract | System initialized. | Preview placement before placing. | `game-building-core/test-005.ts` |
