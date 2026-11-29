# GAME-VEHICLE-FUEL — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-VEHICLE-FUEL-R001 | Contract | Define. | Capacity defined. | `vehicle-fuel/test-001.ts` |
| T-1002 | GAME-VEHICLE-FUEL-R002 | Contract | Consume. | Fuel consumed. | `vehicle-fuel/test-002.ts` |
| T-1003 | GAME-VEHICLE-FUEL-R003 | Contract | Display. | Gauge shown. | `vehicle-fuel/test-003.ts` |
| T-1004 | GAME-VEHICLE-FUEL-R004 | Contract | Refuel. | Vehicle refueled. | `vehicle-fuel/test-004.ts` |
| T-1005 | GAME-VEHICLE-FUEL-R005 | Contract | Empty. | Vehicle stops. | `vehicle-fuel/test-005.ts` |
