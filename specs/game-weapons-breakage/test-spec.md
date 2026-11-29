# GAME-WEAPONS-BREAKAGE — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-WEAPONS-BREAKAGE-R001 | Unit | Exercise the behaviour of: Trigger weapon breakage. | The case passes and the game state matches the row. | `tests/game/weapons-breakage/trigger.test.ts::trigger_weapon_breakage` (planned) |
| T-1002 | GAME-WEAPONS-BREAKAGE-R002 | Unit | Exercise the behaviour of: Replace broken weapon. | The case passes and the game state matches the row. | `tests/game/weapons-breakage/replace.test.ts::replace_broken_weapon` (planned) |
| T-1003 | GAME-WEAPONS-BREAKAGE-R003 | Unit | Exercise the behaviour of: Repair weapon. | The case passes and the game state matches the row. | `tests/game/weapons-breakage/repair.test.ts::repair_weapon` (planned) |
