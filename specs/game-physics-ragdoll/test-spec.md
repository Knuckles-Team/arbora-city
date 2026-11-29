# GAME-PHYSICS-RAGDOLL — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-PHYSICS-RAGDOLL-R001 | Unit | Exercise the behaviour of: Activate ragdoll. | The case passes and the game state matches the row. | `tests/game/physics-ragdoll/activate.test.ts::activate_ragdoll` (planned) |
| T-1002 | GAME-PHYSICS-RAGDOLL-R002 | Unit | Exercise the behaviour of: Set joint limits. | The case passes and the game state matches the row. | `tests/game/physics-ragdoll/joint.test.ts::set_joint_limits` (planned) |
| T-1003 | GAME-PHYSICS-RAGDOLL-R003 | Unit | Exercise the behaviour of: Apply ragdoll forces. | The case passes and the game state matches the row. | `tests/game/physics-ragdoll/force.test.ts::apply_ragdoll_forces` (planned) |
| T-1004 | GAME-PHYSICS-RAGDOLL-R004 | Unit | Exercise the behaviour of: Stabilize ragdoll. | The case passes and the game state matches the row. | `tests/game/physics-ragdoll/stabilize.test.ts::stabilize_ragdoll` (planned) |
| T-1005 | GAME-PHYSICS-RAGDOLL-R005 | Unit | Exercise the behaviour of: Deactivate ragdoll. | The case passes and the game state matches the row. | `tests/game/physics-ragdoll/deactivate.test.ts::deactivate_ragdoll` (planned) |
