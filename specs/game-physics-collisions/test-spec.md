# GAME-PHYSICS-COLLISIONS — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-PHYSICS-COLLISIONS-R001 | Unit | Exercise the behaviour of: Create a collision shape. | The case passes and the game state matches the row. | `tests/game/physics-collisions/index.test.ts::create_a_collision_shape` (planned) |
| T-1002 | GAME-PHYSICS-COLLISIONS-R002 | Unit | Exercise the behaviour of: Detect collision. | The case passes and the game state matches the row. | `tests/game/physics-collisions/detect.test.ts::detect_collision` (planned) |
| T-1003 | GAME-PHYSICS-COLLISIONS-R003 | Unit | Exercise the behaviour of: Resolve collision. | The case passes and the game state matches the row. | `tests/game/physics-collisions/resolve.test.ts::resolve_collision` (planned) |
| T-1004 | GAME-PHYSICS-COLLISIONS-R004 | Unit | Exercise the behaviour of: Raycast collision. | The case passes and the game state matches the row. | `tests/game/physics-collisions/raycast.test.ts::raycast_collision` (planned) |
| T-1005 | GAME-PHYSICS-COLLISIONS-R005 | Unit | Exercise the behaviour of: Collision callback. | The case passes and the game state matches the row. | `tests/game/physics-collisions/callback.test.ts::collision_callback` (planned) |
| T-1006 | GAME-PHYSICS-COLLISIONS-R006 | Unit | Exercise the behaviour of: Ignore collision pairs. | The case passes and the game state matches the row. | `tests/game/physics-collisions/ignore.test.ts::ignore_collision_pairs` (planned) |
| T-1007 | GAME-PHYSICS-COLLISIONS-R007 | Unit | Exercise the behaviour of: Query overlapping shapes. | The case passes and the game state matches the row. | `tests/game/physics-collisions/overlap.test.ts::query_overlapping_shapes` (planned) |
| T-1008 | GAME-PHYSICS-COLLISIONS-R008 | Unit | Exercise the behaviour of: Update collision transforms. | The case passes and the game state matches the row. | `tests/game/physics-collisions/transform.test.ts::update_collision_transforms` (planned) |
