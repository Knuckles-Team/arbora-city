# GAME-PHYSICS-EXPLOSION — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-PHYSICS-EXPLOSION-R001 | Unit | Exercise the behaviour of: Calculate blast radius. | The case passes and the game state matches the row. | `tests/game/physics-explosion/blast.test.ts::calculate_blast_radius` (planned) |
| T-1002 | GAME-PHYSICS-EXPLOSION-R002 | Unit | Exercise the behaviour of: Apply explosion force. | The case passes and the game state matches the row. | `tests/game/physics-explosion/force.test.ts::apply_explosion_force` (planned) |
| T-1003 | GAME-PHYSICS-EXPLOSION-R003 | Unit | Exercise the behaviour of: Calculate damage. | The case passes and the game state matches the row. | `tests/game/physics-explosion/damage.test.ts::calculate_damage` (planned) |
| T-1004 | GAME-PHYSICS-EXPLOSION-R004 | Unit | Exercise the behaviour of: Propagate shockwave. | The case passes and the game state matches the row. | `tests/game/physics-explosion/shockwave.test.ts::propagate_shockwave` (planned) |
| T-1005 | GAME-PHYSICS-EXPLOSION-R005 | Unit | Exercise the behaviour of: Destroy objects in blast. | The case passes and the game state matches the row. | `tests/game/physics-explosion/destroy.test.ts::destroy_objects_in_blast` (planned) |
