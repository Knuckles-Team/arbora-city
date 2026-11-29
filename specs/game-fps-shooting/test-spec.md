# GAME-FPS-SHOOTING — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-FPS-SHOOTING-R001 | Unit | Exercise the behaviour of: Fire a weapon. | The case passes and the game state matches the row. | `tests/game/fps-shooting/fire.test.ts::fire_a_weapon` (planned) |
| T-1002 | GAME-FPS-SHOOTING-R002 | Unit | Exercise the behaviour of: Cast a weapon ray. | The case passes and the game state matches the row. | `tests/game/fps-shooting/raycast.test.ts::cast_a_weapon_ray` (planned) |
| T-1003 | GAME-FPS-SHOOTING-R003 | Unit | Exercise the behaviour of: Detect a hit. | The case passes and the game state matches the row. | `tests/game/fps-shooting/hit.test.ts::detect_a_hit` (planned) |
| T-1004 | GAME-FPS-SHOOTING-R004 | Unit | Exercise the behaviour of: Apply damage. | The case passes and the game state matches the row. | `tests/game/fps-shooting/damage.test.ts::apply_damage` (planned) |
| T-1005 | GAME-FPS-SHOOTING-R005 | Unit | Exercise the behaviour of: Track ammunition. | The case passes and the game state matches the row. | `tests/game/fps-shooting/ammo.test.ts::track_ammunition` (planned) |
| T-1006 | GAME-FPS-SHOOTING-R006 | Unit | Exercise the behaviour of: Switch weapons. | The case passes and the game state matches the row. | `tests/game/fps-shooting/switch.test.ts::switch_weapons` (planned) |
| T-1007 | GAME-FPS-SHOOTING-R007 | Unit | Exercise the behaviour of: Reload a weapon. | The case passes and the game state matches the row. | `tests/game/fps-shooting/reload.test.ts::reload_a_weapon` (planned) |
| T-1008 | GAME-FPS-SHOOTING-R008 | Unit | Exercise the behaviour of: Handle empty magazine. | The case passes and the game state matches the row. | `tests/game/fps-shooting/empty.test.ts::handle_empty_magazine` (planned) |
| T-1009 | GAME-FPS-SHOOTING-R009 | Unit | Exercise the behaviour of: Weapon spread. | The case passes and the game state matches the row. | `tests/game/fps-shooting/spread.test.ts::weapon_spread` (planned) |
| T-1010 | GAME-FPS-SHOOTING-R010 | Unit | Exercise the behaviour of: Weapon recoil. | The case passes and the game state matches the row. | `tests/game/fps-shooting/recoil.test.ts::weapon_recoil` (planned) |
