# GAME-VEHICLE-LIGHTS — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-VEHICLE-LIGHTS-R001 | Contract | Place. | Headlights placed. | `vehicle-lights/test-001.ts` |
| T-1002 | GAME-VEHICLE-LIGHTS-R002 | Contract | Place. | Taillights placed. | `vehicle-lights/test-002.ts` |
| T-1003 | GAME-VEHICLE-LIGHTS-R003 | Contract | Brake. | Brake lights on. | `vehicle-lights/test-003.ts` |
| T-1004 | GAME-VEHICLE-LIGHTS-R004 | Contract | Blink. | Indicators blink. | `vehicle-lights/test-004.ts` |
| T-1005 | GAME-VEHICLE-LIGHTS-R005 | Contract | Toggle. | Lights toggled. | `vehicle-lights/test-005.ts` |
