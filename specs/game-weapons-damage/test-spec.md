# GAME-WEAPONS-DAMAGE — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-WEAPONS-DAMAGE-R001 | Unit | Exercise the behaviour of: Apply damage to a target. | The case passes and the game state matches the row. | `tests/game/weapons-damage/damage.test.ts::apply_damage_to_a_target` (planned) |
| T-1002 | GAME-WEAPONS-DAMAGE-R002 | Unit | Exercise the behaviour of: Reduce health by damage. | The case passes and the game state matches the row. | `tests/game/weapons-damage/damage.test.ts::reduce_health_by_damage` (planned) |
| T-1003 | GAME-WEAPONS-DAMAGE-R003 | Unit | Exercise the behaviour of: Mitigate damage with armor. | The case passes and the game state matches the row. | `tests/game/weapons-damage/damage.test.ts::mitigate_damage_with_armor` (planned) |
| T-1004 | GAME-WEAPONS-DAMAGE-R004 | Unit | Exercise the behaviour of: Reduce armor by damage. | The case passes and the game state matches the row. | `tests/game/weapons-damage/damage.test.ts::reduce_armor_by_damage` (planned) |
| T-1005 | GAME-WEAPONS-DAMAGE-R005 | Unit | Exercise the behaviour of: Calculate hit zone multiplier. | The case passes and the game state matches the row. | `tests/game/weapons-damage/damage.test.ts::calculate_hit_zone_multiplier` (planned) |
| T-1006 | GAME-WEAPONS-DAMAGE-R006 | Unit | Exercise the behaviour of: Trigger death. | The case passes and the game state matches the row. | `tests/game/weapons-damage/damage.test.ts::trigger_death` (planned) |
| T-1007 | GAME-WEAPONS-DAMAGE-R007 | Unit | Exercise the behaviour of: Track damage source. | The case passes and the game state matches the row. | `tests/game/weapons-damage/damage.test.ts::track_damage_source` (planned) |
| T-1008 | GAME-WEAPONS-DAMAGE-R008 | Unit | Exercise the behaviour of: Damage type handling. | The case passes and the game state matches the row. | `tests/game/weapons-damage/damage.test.ts::damage_type_handling` (planned) |
