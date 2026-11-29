# GAME-WEAPONS-SMGS — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-WEAPONS-SMGS-R001 | Contract | Define SMG. | SMG type created. | `weapons-smgs/test-001.ts` |
| T-1002 | GAME-WEAPONS-SMGS-R002 | Contract | Switch to SMG. | Active weapon changed to SMG. | `weapons-smgs/test-002.ts` |
| T-1003 | GAME-WEAPONS-SMGS-R003 | Contract | Fire SMG. | SMG fires with correct stats. | `weapons-smgs/test-003.ts` |
| T-1004 | GAME-WEAPONS-SMGS-R004 | Contract | Reload SMG. | SMG reloaded. | `weapons-smgs/test-004.ts` |
| T-1005 | GAME-WEAPONS-SMGS-R005 | Contract | Equip barrel. | Barrel stats applied. | `weapons-smgs/test-005.ts` |
| T-1006 | GAME-WEAPONS-SMGS-R006 | Contract | Equip sight. | Sight applied. | `weapons-smgs/test-006.ts` |
| T-1007 | GAME-WEAPONS-SMGS-R007 | Contract | Equip stock. | Stability improved. | `weapons-smgs/test-007.ts` |
| T-1008 | GAME-WEAPONS-SMGS-R008 | Contract | Equip magazine. | Magazine capacity increased. | `weapons-smgs/test-008.ts` |
