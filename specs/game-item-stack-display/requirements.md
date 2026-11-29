# GAME-ITEMS-STACK-DISPLAY — Requirements

Governing spec: [spec.md](spec.md).

Each row is one requirement. A child row `.n` is one verifiable part of its parent row. A row names the file it touches, its caller chain, its Shape sentence, the test that proves it as `path::name`, and its `Depends:` clause.

| ID | Requirement | Acceptance |
|---|---|---|
| `GAME-ITEMS-STACK-DISPLAY-R001` | **Display stack count.** The game displays the item stack count on the HUD. Caller chain: `src/game/items/items/stack-display/index.ts` -> `src/game/items/items/stack-display/count.ts` (planned). Shape: `src/game/items/items/stack-display/count.ts` (planned); it exports one function for this row, `display_stack_count`, and reuses the shared helpers in `src/game/items/items/stack-display/` that exist when the owning change lands. Depends: none. | `tests/game/item-stack-display/count.test.ts::display_stack_count` (planned, unit): the row holds when this case passes. |
| `GAME-ITEMS-STACK-DISPLAY-R002` | **Position stack number.** The game positions the stack count number on the item icon. Caller chain: `src/game/items/items/index.ts` -> `src/game/items/items/stack-display/position.ts` -> `calculatePosition()`. Shape: `src/game/items/items/stack-display/position.ts` exports `StackPositionResult`, `calculatePosition`, `shouldWarn`, `formatStackCount`, `buildStackDisplay`; it holds the behaviour in one module and reuses no helper from another module. Depends: none. | `tests/game/item-stack-display/position.test.ts::position_stack_number` (planned, unit): the row holds when this case passes. |
| `GAME-ITEMS-STACK-DISPLAY-R003` | **Warn stack overflow.** The game warns when the item stack exceeds the maximum. Caller chain: `src/game/items/items/index.ts` -> `src/game/items/items/stack-display/warn.ts` -> `checkOverflow()`. Shape: `src/game/items/items/stack-display/warn.ts` exports `OverflowWarning`, `checkOverflow`, `clampStack`, `buildWarningDisplay`; it holds the behaviour in one module and reuses no helper from another module. Depends: none. | `tests/game/item-stack-display/warn.test.ts::warn_stack_overflow` (planned, unit): the row holds when this case passes. |
