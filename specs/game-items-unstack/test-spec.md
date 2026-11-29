# GAME-ITEMS-UNSTACK — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-ITEMS-UNSTACK-R001 | Unit | Exercise the behaviour of: Split item stack. | The case passes and the game state matches the row. | `tests/game/items-unstack/split.test.ts::split_item_stack` (planned) |
| T-1002 | GAME-ITEMS-UNSTACK-R002 | Unit | Exercise the behaviour of: Confirm stack split. | The case passes and the game state matches the row. | `tests/game/items-unstack/confirm.test.ts::confirm_stack_split` (planned) |
| T-1003 | GAME-ITEMS-UNSTACK-R003 | Unit | Exercise the behaviour of: Remove partial stack. | The case passes and the game state matches the row. | `tests/game/items-unstack/remove.test.ts::remove_partial_stack` (planned) |
