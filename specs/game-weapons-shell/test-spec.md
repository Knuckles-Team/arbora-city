# GAME-WEAPONS-SHELL — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-WEAPONS-SHELL-R001 | Unit | Exercise the behaviour of: Eject shell on fire. | The case passes and the game state matches the row. | `tests/game/weapons-shell/eject.test.ts::eject_shell_on_fire` (planned) |
| T-1002 | GAME-WEAPONS-SHELL-R002 | Unit | Exercise the behaviour of: Apply shell physics. | The case passes and the game state matches the row. | `tests/game/weapons-shell/physics.test.ts::apply_shell_physics` (planned) |
| T-1003 | GAME-WEAPONS-SHELL-R003 | Unit | Exercise the behaviour of: Land shell. | The case passes and the game state matches the row. | `tests/game/weapons-shell/land.test.ts::land_shell` (planned) |
| T-1004 | GAME-WEAPONS-SHELL-R004 | Unit | Exercise the behaviour of: Pick up shell. | The case passes and the game state matches the row. | `tests/game/weapons-shell/pickup.test.ts::pick_up_shell` (planned) |
