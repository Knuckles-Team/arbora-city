# GAME-WEAPONS-OVERHEAT — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-WEAPONS-OVERHEAT-R001 | Unit | Exercise the behaviour of: Increase weapon heat. | The case passes and the game state matches the row. | `tests/game/weapons-overheat/increase.test.ts::increase_weapon_heat` (planned) |
| T-1002 | GAME-WEAPONS-OVERHEAT-R002 | Unit | Exercise the behaviour of: Decrease weapon heat. | The case passes and the game state matches the row. | `tests/game/weapons-overheat/decrease.test.ts::decrease_weapon_heat` (planned) |
| T-1003 | GAME-WEAPONS-OVERHEAT-R003 | Unit | Exercise the behaviour of: Display heat gauge. | The case passes and the game state matches the row. | `tests/game/weapons-overheat/gauge.test.ts::display_heat_gauge` (planned) |
| T-1004 | GAME-WEAPONS-OVERHEAT-R004 | Unit | Exercise the behaviour of: Overheat weapon. | The case passes and the game state matches the row. | `tests/game/weapons-overheat/overheat.test.ts::overheat_weapon` (planned) |
| T-1005 | GAME-WEAPONS-OVERHEAT-R005 | Unit | Exercise the behaviour of: Prevent firing when hot. | The case passes and the game state matches the row. | `tests/game/weapons-overheat/prevent.test.ts::prevent_firing_when_hot` (planned) |
