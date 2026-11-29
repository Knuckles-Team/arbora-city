# GAME-WEAPONS-SHOTGUNS — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-WEAPONS-SHOTGUNS-R001 | Contract | Define shotgun. | Shotgun type created. | `weapons-shotguns/test-001.ts` |
| T-1002 | GAME-WEAPONS-SHOTGUNS-R002 | Contract | Switch to shotgun. | Active weapon changed to shotgun. | `weapons-shotguns/test-002.ts` |
| T-1003 | GAME-WEAPONS-SHOTGUNS-R003 | Contract | Fire shotgun. | Pellets fired with correct stats. | `weapons-shotguns/test-003.ts` |
| T-1004 | GAME-WEAPONS-SHOTGUNS-R004 | Contract | Reload shotgun. | Shotgun reloaded. | `weapons-shotguns/test-004.ts` |
| T-1005 | GAME-WEAPONS-SHOTGUNS-R005 | Contract | Equip choke. | Spread reduced. | `weapons-shotguns/test-005.ts` |
| T-1006 | GAME-WEAPONS-SHOTGUNS-R006 | Contract | Equip barrel. | Range improved. | `weapons-shotguns/test-006.ts` |
| T-1007 | GAME-WEAPONS-SHOTGUNS-R007 | Contract | Fire shotgun. | Pump animation plays. | `weapons-shotguns/test-007.ts` |
| T-1008 | GAME-WEAPONS-SHOTGUNS-R008 | Contract | Equip stock. | Handling improved. | `weapons-shotguns/test-008.ts` |
