# GAME-ITEMS-DESTROY — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-ITEMS-DESTROY-R001 | Unit | Exercise the behaviour of: Destroy item. | The case passes and the game state matches the row. | `tests/game/item-destroy/destroy.test.ts::destroy_item` (planned) |
| T-1002 | GAME-ITEMS-DESTROY-R002 | Unit | Exercise the behaviour of: Confirm item destroy. | The case passes and the game state matches the row. | `tests/game/item-destroy/confirm.test.ts::confirm_item_destroy` (planned) |
| T-1003 | GAME-ITEMS-DESTROY-R003 | Unit | Exercise the behaviour of: Play destroy effect. | The case passes and the game state matches the row. | `tests/game/item-destroy/effect.test.ts::play_destroy_effect` (planned) |
