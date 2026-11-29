# GAME-PHYSICS-DESTRUCTION — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-PHYSICS-DESTRUCTION-R001 | Unit | Exercise the behaviour of: Define a destructible object. | The case passes and the game state matches the row. | `tests/game/physics-destruction/define.test.ts::define_a_destructible_object` (planned) |
| T-1002 | GAME-PHYSICS-DESTRUCTION-R002 | Unit | Exercise the behaviour of: Apply damage to object. | The case passes and the game state matches the row. | `tests/game/physics-destruction/damage.test.ts::apply_damage_to_object` (planned) |
| T-1003 | GAME-PHYSICS-DESTRUCTION-R003 | Unit | Exercise the behaviour of: Break an object. | The case passes and the game state matches the row. | `tests/game/physics-destruction/break.test.ts::break_an_object` (planned) |
| T-1004 | GAME-PHYSICS-DESTRUCTION-R004 | Unit | Exercise the behaviour of: Generate debris. | The case passes and the game state matches the row. | `tests/game/physics-destruction/debris.test.ts::generate_debris` (planned) |
| T-1005 | GAME-PHYSICS-DESTRUCTION-R005 | Unit | Exercise the behaviour of: Replace with debris. | The case passes and the game state matches the row. | `tests/game/physics-destruction/replace.test.ts::replace_with_debris` (planned) |
