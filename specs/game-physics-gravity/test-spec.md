# GAME-PHYSICS-GRAVITY — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-PHYSICS-GRAVITY-R001 | Unit | Exercise the behaviour of: Apply gravity. | The case passes and the game state matches the row. | `tests/game/physics-gravity/apply.test.ts::apply_gravity` (planned) |
| T-1002 | GAME-PHYSICS-GRAVITY-R002 | Unit | Exercise the behaviour of: Integrate velocity. | The case passes and the game state matches the row. | `tests/game/physics-gravity/integrate.test.ts::integrate_velocity` (planned) |
| T-1003 | GAME-PHYSICS-GRAVITY-R003 | Unit | Exercise the behaviour of: Apply drag. | The case passes and the game state matches the row. | `tests/game/physics-gravity/drag.test.ts::apply_drag` (planned) |
| T-1004 | GAME-PHYSICS-GRAVITY-R004 | Unit | Exercise the behaviour of: Move kinematic body. | The case passes and the game state matches the row. | `tests/game/physics-gravity/kinematic.test.ts::move_kinematic_body` (planned) |
| T-1005 | GAME-PHYSICS-GRAVITY-R005 | Unit | Exercise the behaviour of: Bounce a body. | The case passes and the game state matches the row. | `tests/game/physics-gravity/bounce.test.ts::bounce_a_body` (planned) |
| T-1006 | GAME-PHYSICS-GRAVITY-R006 | Unit | Exercise the behaviour of: Zero gravity. | The case passes and the game state matches the row. | `tests/game/physics-gravity/zero.test.ts::zero_gravity` (planned) |
| T-1007 | GAME-PHYSICS-GRAVITY-R007 | Unit | Exercise the behaviour of: Simulate weight. | The case passes and the game state matches the row. | `tests/game/physics-gravity/weight.test.ts::simulate_weight` (planned) |
| T-1008 | GAME-PHYSICS-GRAVITY-R008 | Unit | Exercise the behaviour of: Apply force. | The case passes and the game state matches the row. | `tests/game/physics-gravity/force.test.ts::apply_force` (planned) |
