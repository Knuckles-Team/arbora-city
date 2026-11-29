# GAME-BUILDING-STRUCTURAL — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-BUILDING-STRUCTURAL-R001 | Contract | System initialized. | Calculate load chain. | `game-building-structural/test-001.ts` |
| T-1002 | GAME-BUILDING-STRUCTURAL-R002 | Contract | System initialized. | Validate structural support. | `game-building-structural/test-002.ts` |
| T-1003 | GAME-BUILDING-STRUCTURAL-R003 | Contract | System initialized. | Detect weak points. | `game-building-structural/test-003.ts` |
| T-1004 | GAME-BUILDING-STRUCTURAL-R004 | Contract | System initialized. | Prevent unsupported placement. | `game-building-structural/test-004.ts` |
| T-1005 | GAME-BUILDING-STRUCTURAL-R005 | Contract | System initialized. | Cascade collapse on support removal. | `game-building-structural/test-005.ts` |
