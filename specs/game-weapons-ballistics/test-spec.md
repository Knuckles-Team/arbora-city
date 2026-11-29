# GAME-WEAPONS-BALLISTICS — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-WEAPONS-BALLISTICS-R001 | Contract | Fire weapon. | Trajectory calculated. | `weapons-ballistics/test-001.ts` |
| T-1002 | GAME-WEAPONS-BALLISTICS-R002 | Contract | Calculate drop. | Drop applied to trajectory. | `weapons-ballistics/test-002.ts` |
| T-1003 | GAME-WEAPONS-BALLISTICS-R003 | Contract | Calculate falloff. | Damage reduced by distance. | `weapons-ballistics/test-003.ts` |
| T-1004 | GAME-WEAPONS-BALLISTICS-R004 | Contract | Hit armored target. | Penetration calculated. | `weapons-ballistics/test-004.ts` |
| T-1005 | GAME-WEAPONS-BALLISTICS-R005 | Contract | Hit reflective surface. | Ricochet calculated. | `weapons-ballistics/test-005.ts` |
| T-1006 | GAME-WEAPONS-BALLISTICS-R006 | Contract | Get velocity. | Velocity returned. | `weapons-ballistics/test-006.ts` |
| T-1007 | GAME-WEAPONS-BALLISTICS-R007 | Contract | Calculate drift. | Drift applied. | `weapons-ballistics/test-007.ts` |
| T-1008 | GAME-WEAPONS-BALLISTICS-R008 | Contract | Fire weapon. | Spread calculated. | `weapons-ballistics/test-008.ts` |
