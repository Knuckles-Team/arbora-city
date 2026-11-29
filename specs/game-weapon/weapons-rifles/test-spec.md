# GAME-WEAPONS-RIFLES — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-WEAPONS-RIFLES-R001 | Contract | Define rifle. | Rifle type created. | `weapons-rifles/test-001.ts` |
| T-1002 | GAME-WEAPONS-RIFLES-R002 | Contract | Switch to rifle. | Active weapon changed to rifle. | `weapons-rifles/test-002.ts` |
| T-1003 | GAME-WEAPONS-RIFLES-R003 | Contract | Fire rifle. | Rifle fires with correct stats. | `weapons-rifles/test-003.ts` |
| T-1004 | GAME-WEAPONS-RIFLES-R004 | Contract | Reload rifle. | Rifle reloaded. | `weapons-rifles/test-004.ts` |
| T-1005 | GAME-WEAPONS-RIFLES-R005 | Contract | Equip barrel. | Barrel stats applied. | `weapons-rifles/test-005.ts` |
| T-1006 | GAME-WEAPONS-RIFLES-R006 | Contract | Equip scope. | Scope applied. | `weapons-rifles/test-006.ts` |
| T-1007 | GAME-WEAPONS-RIFLES-R007 | Contract | Equip bipod. | Stability improved when prone. | `weapons-rifles/test-007.ts` |
| T-1008 | GAME-WEAPONS-RIFLES-R008 | Contract | Equip magazine. | Magazine capacity increased. | `weapons-rifles/test-008.ts` |
