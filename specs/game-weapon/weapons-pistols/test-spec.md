# GAME-WEAPONS-PISTOLS — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-WEAPONS-PISTOLS-R001 | Contract | Define pistol. | Pistol type created. | `weapons-pistols/test-001.ts` |
| T-1002 | GAME-WEAPONS-PISTOLS-R002 | Contract | Switch to pistol. | Active weapon changed to pistol. | `weapons-pistols/test-002.ts` |
| T-1003 | GAME-WEAPONS-PISTOLS-R003 | Contract | Fire pistol. | Pistol fires with correct stats. | `weapons-pistols/test-003.ts` |
| T-1004 | GAME-WEAPONS-PISTOLS-R004 | Contract | Reload pistol. | Pistol reloaded. | `weapons-pistols/test-004.ts` |
| T-1005 | GAME-WEAPONS-PISTOLS-R005 | Contract | Equip grip. | Recoil reduced. | `weapons-pistols/test-005.ts` |
| T-1006 | GAME-WEAPONS-PISTOLS-R006 | Contract | Equip laser. | Accuracy improved. | `weapons-pistols/test-006.ts` |
| T-1007 | GAME-WEAPONS-PISTOLS-R007 | Contract | Equip suppressor. | Sound reduced. | `weapons-pistols/test-007.ts` |
| T-1008 | GAME-WEAPONS-PISTOLS-R008 | Contract | Equip magazine. | Magazine capacity increased. | `weapons-pistols/test-008.ts` |
