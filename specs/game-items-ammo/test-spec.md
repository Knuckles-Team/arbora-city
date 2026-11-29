# GAME-ITEMS-AMMO — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-ITEMS-AMMO-R001 | Unit | Exercise the behaviour of: Define an ammo type. | The case passes and the game state matches the row. | `tests/game/items-ammo/ammo.test.ts::define_an_ammo_type` (planned) |
| T-1002 | GAME-ITEMS-AMMO-R002 | Unit | Exercise the behaviour of: Pick up ammo. | The case passes and the game state matches the row. | `tests/game/items-ammo/ammo-pickup.test.ts::pick_up_ammo` (planned) |
| T-1003 | GAME-ITEMS-AMMO-R003 | Unit | Exercise the behaviour of: Consume ammo. | The case passes and the game state matches the row. | `tests/game/items-ammo/ammo-consume.test.ts::consume_ammo` (planned) |
| T-1004 | GAME-ITEMS-AMMO-R004 | Unit | Exercise the behaviour of: Check ammo count. | The case passes and the game state matches the row. | `tests/game/items-ammo/ammo-count.test.ts::check_ammo_count` (planned) |
| T-1005 | GAME-ITEMS-AMMO-R005 | Unit | Exercise the behaviour of: Show ammo on HUD. | The case passes and the game state matches the row. | `tests/game/items-ammo/ammo-hud.test.ts::show_ammo_on_hud` (planned) |
