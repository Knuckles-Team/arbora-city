# GAME-ITEMS-EQUIP-SLOT — Requirements

Governing spec: [spec.md](spec.md).

Each row is one requirement. A child row `.n` is one verifiable part of its parent row. A row names the file it touches, its caller chain, its Shape sentence, the test that proves it as `path::name`, and its `Depends:` clause.

| ID | Requirement | Acceptance |
|---|---|---|
| `GAME-ITEMS-EQUIP-SLOT-R001` | **Assign item to slot.** The game assigns an item to an equipment slot. Caller chain: `src/game/items/items/equip-slot/index.ts` -> `src/game/items/items/equip-slot/assign.ts` (planned). Shape: `src/game/items/items/equip-slot/assign.ts` (planned); it exports one function for this row, `assign_item_to_slot`, and reuses the shared helpers in `src/game/items/items/equip-slot/` that exist when the owning change lands. Depends: none. | `tests/game/item-equip-slot/assign.test.ts::assign_item_to_slot` (planned, unit): the row holds when this case passes. |
| `GAME-ITEMS-EQUIP-SLOT-R002` | **Switch equip slot.** The game switches an item between equipment slots. Caller chain: `src/game/items/items/index.ts` -> `src/game/items/items/equip-slot/switch.ts` -> `switchSlot()`. Shape: `src/game/items/items/equip-slot/switch.ts` exports `SwitchResult`, `switchSlot`, `getEquippedItem`, `listEquippedItems`; it reuses `validateSlot` from `src/game/items/items/equip-slot/validate.ts`. Depends: none. | `tests/game/item-equip-slot/switch.test.ts::switch_equip_slot` (planned, unit): the row holds when this case passes. |
| `GAME-ITEMS-EQUIP-SLOT-R003` | **Validate slot assignment.** The game validates that an item fits in the assigned slot. Caller chain: `src/game/items/items/index.ts` -> `src/game/items/items/equip-slot/validate.ts` -> `validateSlot()`. Shape: `src/game/items/items/equip-slot/validate.ts` exports `Validation`, `validateSlot`, `validateAssignment`, `isSlotOccupied`, `isSlotAvailable`; it holds the behaviour in one module and reuses no helper from another module. Depends: none. | `tests/game/item-equip-slot/validate.test.ts::validate_slot_assignment` (planned, unit): the row holds when this case passes. |
