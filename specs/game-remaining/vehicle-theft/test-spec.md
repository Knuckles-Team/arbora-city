# GAME-VEHICLE-THEFT — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-VEHICLE-THEFT-R001 | Contract | Approach vehicle. | Player enters vehicle. | `vehicle-theft/test-001.ts` |
| T-1002 | GAME-VEHICLE-THEFT-R002 | Contract | Exit vehicle. | Player exits vehicle. | `vehicle-theft/test-002.ts` |
| T-1003 | GAME-VEHICLE-THEFT-R003 | Contract | Press accelerator. | Vehicle accelerates. | `vehicle-theft/test-003.ts` |
| T-1004 | GAME-VEHICLE-THEFT-R004 | Contract | Press brake. | Vehicle brakes. | `vehicle-theft/test-004.ts` |
| T-1005 | GAME-VEHICLE-THEFT-R005 | Contract | Turn steering. | Vehicle turns. | `vehicle-theft/test-005.ts` |
| T-1006 | GAME-VEHICLE-THEFT-R006 | Contract | Activate horn. | Horn sound played. | `vehicle-theft/test-006.ts` |
| T-1007 | GAME-VEHICLE-THEFT-R007 | Contract | Lock vehicle. | Vehicle locked. | `vehicle-theft/test-007.ts` |
| T-1008 | GAME-VEHICLE-THEFT-R008 | Contract | Vehicle hit. | Vehicle damaged. | `vehicle-theft/test-008.ts` |
