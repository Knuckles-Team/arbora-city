# GAME-ITEMS-CONSUMABLES — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-ITEMS-CONSUMABLES-R001 | Unit | Exercise the behaviour of: Define a consumable. | The case passes and the game state matches the row. | `tests/game/items-consumables/types.test.ts::define_a_consumable` (planned) |
| T-1002 | GAME-ITEMS-CONSUMABLES-R002 | Unit | Exercise the behaviour of: Use a consumable. | The case passes and the game state matches the row. | `tests/game/items-consumables/use.test.ts::use_a_consumable` (planned) |
| T-1003 | GAME-ITEMS-CONSUMABLES-R003 | Unit | Exercise the behaviour of: Track buff duration. | The case passes and the game state matches the row. | `tests/game/items-consumables/duration.test.ts::track_buff_duration` (planned) |
| T-1004 | GAME-ITEMS-CONSUMABLES-R004 | Unit | Exercise the behaviour of: End a buff. | The case passes and the game state matches the row. | `tests/game/items-consumables/end.test.ts::end_a_buff` (planned) |
| T-1005 | GAME-ITEMS-CONSUMABLES-R005 | Unit | Exercise the behaviour of: Stack consumables. | The case passes and the game state matches the row. | `tests/game/items-consumables/stack.test.ts::stack_consumables` (planned) |
