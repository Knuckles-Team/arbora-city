# GAME-VEHICLE-HORN — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-VEHICLE-HORN-R001 | Contract | Activate. | Horn activated. | `vehicle-horn/test-001.ts` |
| T-1002 | GAME-VEHICLE-HORN-R002 | Contract | Deactivate. | Horn stopped. | `vehicle-horn/test-002.ts` |
| T-1003 | GAME-VEHICLE-HORN-R003 | Contract | Set. | Duration set. | `vehicle-horn/test-003.ts` |
