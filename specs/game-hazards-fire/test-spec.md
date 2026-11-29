# GAME-HAZARDS-FIRE — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-HAZARDS-FIRE-R001 | Contract | Place fire. | Fire placed. | `hazards-fire/test-001.ts` |
| T-1002 | GAME-HAZARDS-FIRE-R002 | Contract | Spread fire. | Fire spreads. | `hazards-fire/test-002.ts` |
| T-1003 | GAME-HAZARDS-FIRE-R003 | Contract | Entity near fire. | Entity damaged. | `hazards-fire/test-003.ts` |
| T-1004 | GAME-HAZARDS-FIRE-R004 | Contract | Burn object. | Object burns. | `hazards-fire/test-004.ts` |
| T-1005 | GAME-HAZARDS-FIRE-R005 | Contract | Extinguish. | Fire extinguished. | `hazards-fire/test-005.ts` |
| T-1006 | GAME-HAZARDS-FIRE-R006 | Contract | Render fire. | Fire rendered. | `hazards-fire/test-006.ts` |
