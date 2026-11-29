# GAME-SOUND-SPATIAL — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-SOUND-SPATIAL-R001 | Contract | Play sound. | Sound plays at position. | `sound-spatial/test-001.ts` |
| T-1002 | GAME-SOUND-SPATIAL-R002 | Contract | Calculate attenuation. | Volume reduced. | `sound-spatial/test-002.ts` |
| T-1003 | GAME-SOUND-SPATIAL-R003 | Contract | Orient sound. | Sound panned. | `sound-spatial/test-003.ts` |
| T-1004 | GAME-SOUND-SPATIAL-R004 | Contract | Occlude sound. | Volume reduced through wall. | `sound-spatial/test-004.ts` |
| T-1005 | GAME-SOUND-SPATIAL-R005 | Contract | Update listener. | Position updated. | `sound-spatial/test-005.ts` |
| T-1006 | GAME-SOUND-SPATIAL-R006 | Contract | Stop sound. | Sound stopped. | `sound-spatial/test-006.ts` |
