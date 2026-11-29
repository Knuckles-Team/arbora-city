# GAME-WEAPONS-OVERHEAT — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-WEAPONS-OVERHEAT-R001 | Contract | Fire. | Heat increased. | `weapons-overheat/test-001.ts` |
| T-1002 | GAME-WEAPONS-OVERHEAT-R002 | Contract | Wait. | Heat decreases. | `weapons-overheat/test-002.ts` |
| T-1003 | GAME-WEAPONS-OVERHEAT-R003 | Contract | Display. | Gauge shown. | `weapons-overheat/test-003.ts` |
| T-1004 | GAME-WEAPONS-OVERHEAT-R004 | Contract | Overheat. | Weapon overheats. | `weapons-overheat/test-004.ts` |
| T-1005 | GAME-WEAPONS-OVERHEAT-R005 | Contract | Fire. | Firing prevented. | `weapons-overheat/test-005.ts` |
