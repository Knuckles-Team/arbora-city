# GAME-HAZARDS-WATER — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-HAZARDS-WATER-R001 | Contract | Define water. | Water zone created. | `hazards-water/test-001.ts` |
| T-1002 | GAME-HAZARDS-WATER-R002 | Contract | Track drowning. | Drowning tracked. | `hazards-water/test-002.ts` |
| T-1003 | GAME-HAZARDS-WATER-R003 | Contract | Apply damage. | Damage applied. | `hazards-water/test-003.ts` |
| T-1004 | GAME-HAZARDS-WATER-R004 | Contract | Track exhaustion. | Exhaustion tracked. | `hazards-water/test-004.ts` |
| T-1005 | GAME-HAZARDS-WATER-R005 | Contract | Enter water. | Water entry detected. | `hazards-water/test-005.ts` |
| T-1006 | GAME-HAZARDS-WATER-R006 | Contract | Render water. | Water rendered. | `hazards-water/test-006.ts` |
