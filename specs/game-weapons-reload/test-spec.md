# GAME-WEAPONS-RELOAD — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-WEAPONS-RELOAD-R001 | Unit | Exercise the behaviour of: Start a weapon reload. | The case passes and the game state matches the row. | `tests/game/weapons-reload/start.test.ts::start_a_weapon_reload` (planned) |
| T-1002 | GAME-WEAPONS-RELOAD-R002 | Unit | Exercise the behaviour of: Interrupt a reload. | The case passes and the game state matches the row. | `tests/game/weapons-reload/interrupt.test.ts::interrupt_a_reload` (planned) |
| T-1003 | GAME-WEAPONS-RELOAD-R003 | Unit | Exercise the behaviour of: Quick reload. | The case passes and the game state matches the row. | `tests/game/weapons-reload/quick.test.ts::quick_reload` (planned) |
| T-1004 | GAME-WEAPONS-RELOAD-R004 | Unit | Exercise the behaviour of: Track reload progress. | The case passes and the game state matches the row. | `tests/game/weapons-reload/progress.test.ts::track_reload_progress` (planned) |
| T-1005 | GAME-WEAPONS-RELOAD-R005 | Unit | Exercise the behaviour of: Complete a reload. | The case passes and the game state matches the row. | `tests/game/weapons-reload/complete.test.ts::complete_a_reload` (planned) |
| T-1006 | GAME-WEAPONS-RELOAD-R006 | Unit | Exercise the behaviour of: Reload with no ammo. | The case passes and the game state matches the row. | `tests/game/weapons-reload/noammo.test.ts::reload_with_no_ammo` (planned) |
| T-1007 | GAME-WEAPONS-RELOAD-R007 | Unit | Exercise the behaviour of: Reload animation state. | The case passes and the game state matches the row. | `tests/game/weapons-reload/anim.test.ts::reload_animation_state` (planned) |
| T-1008 | GAME-WEAPONS-RELOAD-R008 | Unit | Exercise the behaviour of: Reload sound. | The case passes and the game state matches the row. | `tests/game/weapons-reload/sound.test.ts::reload_sound` (planned) |
