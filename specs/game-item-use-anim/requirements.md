# GAME-ITEMS-USE-ANIM — Requirements

Governing spec: [spec.md](spec.md).

Each row is one requirement. A child row `.n` is one verifiable part of its parent row. A row names the file it touches, its caller chain, its Shape sentence, the test that proves it as `path::name`, and its `Depends:` clause.

| ID | Requirement | Acceptance |
|---|---|---|
| `GAME-ITEMS-USE-ANIM-R001` | **Define item animation.** The game defines an animation for an item use. Caller chain: `src/game/items/items/use-anim/index.ts` -> `src/game/items/items/use-anim/define.ts` (planned). Shape: `src/game/items/items/use-anim/define.ts` (planned); it exports one function for this row, `define_item_animation`, and reuses the shared helpers in `src/game/items/items/use-anim/` that exist when the owning change lands. Depends: none. | `tests/game/item-use-anim/define.test.ts::define_item_animation` (planned, unit): the row holds when this case passes. |
| `GAME-ITEMS-USE-ANIM-R002` | **Trigger item animation.** The game plays the item use animation. Caller chain: `src/game/items/items/index.ts` -> `src/game/items/items/use-anim/trigger.ts` -> `triggerAnimation()`. Shape: `src/game/items/items/use-anim/trigger.ts` exports `AnimationState`, `triggerAnimation`, `tickAnimation`, `canCancel`, `getProgress`; it holds the behaviour in one module and reuses no helper from another module. Depends: none. | `tests/game/item-use-anim/trigger.test.ts::trigger_item_animation` (planned, unit): the row holds when this case passes. |
| `GAME-ITEMS-USE-ANIM-R003` | **Cancel item animation.** The game cancels the item use animation early. Caller chain: `src/game/items/items/index.ts` -> `src/game/items/items/use-anim/cancel.ts` -> `cancelAnimation()`. Shape: `src/game/items/items/use-anim/cancel.ts` exports `CancelResult`, `cancelAnimation`, `forceCancel`, `isFinished`; it holds the behaviour in one module and reuses no helper from another module. Depends: GAME-ITEMS-USE-ANIM-R002. | `tests/game/item-use-anim/cancel.test.ts::cancel_item_animation` (planned, unit): the row holds when this case passes. |
