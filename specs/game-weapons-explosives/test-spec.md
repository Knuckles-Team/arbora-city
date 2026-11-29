# GAME-WEAPONS-EXPLOSIVES — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-WEAPONS-EXPLOSIVES-R001 | Unit | Exercise the behaviour of: Throw a hand grenade. | The case passes and the game state matches the row. | `tests/game/weapons-explosives/define.test.ts::throw_a_hand_grenade` (planned) |
| T-1002 | GAME-WEAPONS-EXPLOSIVES-R002 | Unit | Exercise the behaviour of: Throw a frag grenade. | The case passes and the game state matches the row. | `tests/game/weapons-explosives/define.test.ts::throw_a_frag_grenade` (planned) |
| T-1003 | GAME-WEAPONS-EXPLOSIVES-R003 | Unit | Exercise the behaviour of: Fire a rocket. | The case passes and the game state matches the row. | `tests/game/weapons-explosives/define.test.ts::fire_a_rocket` (planned) |
| T-1004 | GAME-WEAPONS-EXPLOSIVES-R004 | Unit | Exercise the behaviour of: Detonate an explosion. | The case passes and the game state matches the row. | `tests/game/weapons-explosives/define.test.ts::detonate_an_explosion` (planned) |
| T-1005 | GAME-WEAPONS-EXPLOSIVES-R005 | Unit | Exercise the behaviour of: Calculate blast damage. | The case passes and the game state matches the row. | `tests/game/weapons-explosives/damage.test.ts::calculate_blast_damage` (planned) |
| T-1006 | GAME-WEAPONS-EXPLOSIVES-R006 | Unit | Exercise the behaviour of: Destroy destructible objects. | The case passes and the game state matches the row. | `tests/game/weapons-explosives/define.test.ts::destroy_destructible_objects` (planned) |
| T-1007 | GAME-WEAPONS-EXPLOSIVES-R007 | Unit | Exercise the behaviour of: Smoke grenade effect. | The case passes and the game state matches the row. | `tests/game/weapons-explosives/define.test.ts::smoke_grenade_effect` (planned) |
| T-1008 | GAME-WEAPONS-EXPLOSIVES-R008 | Unit | Exercise the behaviour of: Molotov cocktail effect. | The case passes and the game state matches the row. | `tests/game/weapons-explosives/define.test.ts::molotov_cocktail_effect` (planned) |
