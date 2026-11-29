# GAME-WEAPONS-DURABILITY — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-WEAPONS-DURABILITY-R001 | Contract | Track. | Durability tracked. | `weapons-durability/test-001.ts` |
| T-1002 | GAME-WEAPONS-DURABILITY-R002 | Contract | Fire. | Durability decreased. | `weapons-durability/test-002.ts` |
| T-1003 | GAME-WEAPONS-DURABILITY-R003 | Contract | Display. | Durability shown. | `weapons-durability/test-003.ts` |
| T-1004 | GAME-WEAPONS-DURABILITY-R004 | Contract | Warn. | Warning shown. | `weapons-durability/test-004.ts` |
