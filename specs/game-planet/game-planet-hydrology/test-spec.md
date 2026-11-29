# GAME-PLANET-HYDROLOGY — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-PLANET-HYDROLOGY-R001 | Contract | System initialized. | Generate planet-hydrology data. | `game-planet-hydrology/test-001.ts` |
| T-1002 | GAME-PLANET-HYDROLOGY-R002 | Contract | System initialized. | Validate output. | `game-planet-hydrology/test-002.ts` |
| T-1003 | GAME-PLANET-HYDROLOGY-R003 | Contract | System initialized. | Store on planet. | `game-planet-hydrology/test-003.ts` |
| T-1004 | GAME-PLANET-HYDROLOGY-R004 | Contract | System initialized. | Expose API. | `game-planet-hydrology/test-004.ts` |
| T-1005 | GAME-PLANET-HYDROLOGY-R005 | Contract | System initialized. | Handle errors. | `game-planet-hydrology/test-005.ts` |
