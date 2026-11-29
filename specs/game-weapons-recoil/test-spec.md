# GAME-WEAPONS-RECOIL — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-WEAPONS-RECOIL-R001 | Unit | Exercise the behaviour of: Apply recoil force. | The case passes and the game state matches the row. | `tests/game/weapons-recoil/force.test.ts::apply_recoil_force` (planned) |
| T-1002 | GAME-WEAPONS-RECOIL-R002 | Unit | Exercise the behaviour of: Define recoil pattern. | The case passes and the game state matches the row. | `tests/game/weapons-recoil/pattern.test.ts::define_recoil_pattern` (planned) |
| T-1003 | GAME-WEAPONS-RECOIL-R003 | Unit | Exercise the behaviour of: Recover from recoil. | The case passes and the game state matches the row. | `tests/game/weapons-recoil/recover.test.ts::recover_from_recoil` (planned) |
| T-1004 | GAME-WEAPONS-RECOIL-R004 | Unit | Exercise the behaviour of: Reduce recoil with attachment. | The case passes and the game state matches the row. | `tests/game/weapons-recoil/reduce.test.ts::reduce_recoil_with_attachment` (planned) |
