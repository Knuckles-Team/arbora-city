# GAME-WEAPONS-EXPLOSIVES — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-WEAPONS-EXPLOSIVES-R001 | Contract | Throw hand grenade. | Grenade thrown with fuse. | `weapons-explosives/test-001.ts` |
| T-1002 | GAME-WEAPONS-EXPLOSIVES-R002 | Contract | Throw frag grenade. | Grenade thrown with larger blast. | `weapons-explosives/test-002.ts` |
| T-1003 | GAME-WEAPONS-EXPLOSIVES-R003 | Contract | Fire rocket. | Rocket launched. | `weapons-explosives/test-003.ts` |
| T-1004 | GAME-WEAPONS-EXPLOSIVES-R004 | Contract | Detonate. | Explosion damages targets. | `weapons-explosives/test-004.ts` |
| T-1005 | GAME-WEAPONS-EXPLOSIVES-R005 | Contract | Calculate damage. | Damage calculated based on radius. | `weapons-explosives/test-005.ts` |
| T-1006 | GAME-WEAPONS-EXPLOSIVES-R006 | Contract | Explosion near object. | Object destroyed. | `weapons-explosives/test-006.ts` |
| T-1007 | GAME-WEAPONS-EXPLOSIVES-R007 | Contract | Throw smoke. | Smoke screen created. | `weapons-explosives/test-007.ts` |
| T-1008 | GAME-WEAPONS-EXPLOSIVES-R008 | Contract | Throw molotov. | Fire area created. | `weapons-explosives/test-008.ts` |
