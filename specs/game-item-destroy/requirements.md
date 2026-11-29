# GAME-ITEMS-DESTROY — Requirements

Governing spec: [spec.md](spec.md).

Each row is one requirement. A child row `.n` is one verifiable part of its parent row. A row names the file it touches, its caller chain, its Shape sentence, the test that proves it as `path::name`, and its `Depends:` clause.

| ID | Requirement | Acceptance |
|---|---|---|
| `GAME-ITEMS-DESTROY-R001` | **Destroy item.** The game destroys an item. Caller chain: `src/game/items/items/index.ts` -> `src/game/items/items/destroy/destroy.ts` -> `destroyItem()`. Shape: `src/game/items/items/destroy/destroy.ts` exports `DestroyResult`, `destroyItem`, `destroyAllOfType`; it holds the behaviour in one module and reuses no helper from another module. Depends: none. | `tests/game/item-destroy/destroy.test.ts::destroy_item` (planned, unit): the row holds when this case passes. |
| `GAME-ITEMS-DESTROY-R002` | **Confirm item destroy.** The game shows a confirmation for item destruction. Caller chain: `src/game/items/items/index.ts` -> `src/game/items/items/destroy/confirm.ts` -> `createDestroyConfirmation()`. Shape: `src/game/items/items/destroy/confirm.ts` exports `DestroyConfirmationState`, `DestroyConfirmResult`, `createDestroyConfirmation`, `confirmDestroy`, `dismissDestroy`; it holds the behaviour in one module and reuses no helper from another module. Depends: none. | `tests/game/item-destroy/confirm.test.ts::confirm_item_destroy` (planned, unit): the row holds when this case passes. |
| `GAME-ITEMS-DESTROY-R003` | **Play destroy effect.** The game plays a destruction visual effect. Caller chain: `src/game/items/items/index.ts` -> `src/game/items/items/destroy/effect.ts` -> `registerEffect()`. Shape: `src/game/items/items/destroy/effect.ts` exports `DestroyEffect`, `PlayEffectResult`, `registerEffect`, `playDestroyEffect`, `tickEffect`; it holds the behaviour in one module and reuses no helper from another module. Depends: none. | `tests/game/item-destroy/effect.test.ts::play_destroy_effect` (planned, unit): the row holds when this case passes. |
