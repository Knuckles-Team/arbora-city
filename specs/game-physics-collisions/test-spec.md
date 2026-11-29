# GAME-PHYSICS-COLLISIONS — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-PHYSICS-COLLISIONS-R001 | Contract | Create shape. | Shape created. | `physics-collisions/test-001.ts` |
| T-1002 | GAME-PHYSICS-COLLISIONS-R002 | Contract | Detect collision. | Collision detected. | `physics-collisions/test-002.ts` |
| T-1003 | GAME-PHYSICS-COLLISIONS-R003 | Contract | Resolve collision. | Shapes separated. | `physics-collisions/test-003.ts` |
| T-1004 | GAME-PHYSICS-COLLISIONS-R004 | Contract | Raycast. | Raycast detected. | `physics-collisions/test-004.ts` |
| T-1005 | GAME-PHYSICS-COLLISIONS-R005 | Contract | Collision. | Callback triggered. | `physics-collisions/test-005.ts` |
| T-1006 | GAME-PHYSICS-COLLISIONS-R006 | Contract | Ignore pair. | Pair ignored. | `physics-collisions/test-006.ts` |
| T-1007 | GAME-PHYSICS-COLLISIONS-R007 | Contract | Query. | Overlaps returned. | `physics-collisions/test-007.ts` |
| T-1008 | GAME-PHYSICS-COLLISIONS-R008 | Contract | Update. | Transform updated. | `physics-collisions/test-008.ts` |
