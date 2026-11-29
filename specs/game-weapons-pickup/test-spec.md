# GAME-WEAPONS-PICKUP — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-WEAPONS-PICKUP-R001 | Unit | Exercise the behaviour of: Detect weapon proximity. | The case passes and the game state matches the row. | `tests/game/weapons-pickup/pickup.test.ts::detect_weapon_proximity` (planned) |
| T-1002 | GAME-WEAPONS-PICKUP-R002 | Unit | Exercise the behaviour of: Show pickup prompt. | The case passes and the game state matches the row. | `tests/game/weapons-pickup/prompt.test.ts::show_pickup_prompt` (planned) |
| T-1003 | GAME-WEAPONS-PICKUP-R003 | Unit | Exercise the behaviour of: Transfer weapon to inventory. | The case passes and the game state matches the row. | `tests/game/weapons-pickup/transfer.test.ts::transfer_weapon_to_inventory` (planned) |
| T-1004 | GAME-WEAPONS-PICKUP-R004 | Unit | Exercise the behaviour of: Play pickup animation. | The case passes and the game state matches the row. | `tests/game/weapons-pickup/anim.test.ts::play_pickup_animation` (planned) |
