# GAME-WEAPONS-SNIPERS — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-WEAPONS-SNIPERS-R001 | Contract | Define sniper. | Sniper type created. | `weapons-snipers/test-001.ts` |
| T-1002 | GAME-WEAPONS-SNIPERS-R002 | Contract | Switch to sniper. | Active weapon changed to sniper. | `weapons-snipers/test-002.ts` |
| T-1003 | GAME-WEAPONS-SNIPERS-R003 | Contract | Fire sniper. | Bullet fired with correct trajectory. | `weapons-snipers/test-003.ts` |
| T-1004 | GAME-WEAPONS-SNIPERS-R004 | Contract | Reload sniper. | Sniper reloaded. | `weapons-snipers/test-004.ts` |
| T-1005 | GAME-WEAPONS-SNIPERS-R005 | Contract | Zoom scope. | Camera zooms to scope level. | `weapons-snipers/test-005.ts` |
| T-1006 | GAME-WEAPONS-SNIPERS-R006 | Contract | Fire sniper. | Bolt animation plays. | `weapons-snipers/test-006.ts` |
| T-1007 | GAME-WEAPONS-SNIPERS-R007 | Contract | Fire at distance. | Bullet drop calculated. | `weapons-snipers/test-007.ts` |
| T-1008 | GAME-WEAPONS-SNIPERS-R008 | Contract | Attach scope. | Scope equipped. | `weapons-snipers/test-008.ts` |
