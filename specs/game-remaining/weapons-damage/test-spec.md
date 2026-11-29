# GAME-WEAPONS-DAMAGE — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-WEAPONS-DAMAGE-R001 | Contract | Hit target. | Damage applied. | `weapons-damage/test-001.ts` |
| T-1002 | GAME-WEAPONS-DAMAGE-R002 | Contract | Apply damage. | Health reduced. | `weapons-damage/test-002.ts` |
| T-1003 | GAME-WEAPONS-DAMAGE-R003 | Contract | Target has armor. | Damage mitigated. | `weapons-damage/test-003.ts` |
| T-1004 | GAME-WEAPONS-DAMAGE-R004 | Contract | Armor absorbs damage. | Armor reduced. | `weapons-damage/test-004.ts` |
| T-1005 | GAME-WEAPONS-DAMAGE-R005 | Contract | Hit zone determined. | Multiplier applied. | `weapons-damage/test-005.ts` |
| T-1006 | GAME-WEAPONS-DAMAGE-R006 | Contract | Health reaches zero. | Death triggered. | `weapons-damage/test-006.ts` |
| T-1007 | GAME-WEAPONS-DAMAGE-R007 | Contract | Apply damage. | Damage source tracked. | `weapons-damage/test-007.ts` |
| T-1008 | GAME-WEAPONS-DAMAGE-R008 | Contract | Apply damage. | Damage type processed. | `weapons-damage/test-008.ts` |
