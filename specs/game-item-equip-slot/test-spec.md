# GAME-ITEMS-EQUIP-SLOT — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-ITEMS-EQUIP-SLOT-R001 | Unit | Exercise the behaviour of: Assign item to slot. | The case passes and the game state matches the row. | `tests/game/item-equip-slot/assign.test.ts::assign_item_to_slot` (planned) |
| T-1002 | GAME-ITEMS-EQUIP-SLOT-R002 | Unit | Exercise the behaviour of: Switch equip slot. | The case passes and the game state matches the row. | `tests/game/item-equip-slot/switch.test.ts::switch_equip_slot` (planned) |
| T-1003 | GAME-ITEMS-EQUIP-SLOT-R003 | Unit | Exercise the behaviour of: Validate slot assignment. | The case passes and the game state matches the row. | `tests/game/item-equip-slot/validate.test.ts::validate_slot_assignment` (planned) |
