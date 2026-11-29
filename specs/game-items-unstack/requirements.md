# GAME-ITEMS-UNSTACK — Requirements

Governing spec: [spec.md](spec.md).

Each row is one requirement. A child row `.n` is one verifiable part of its parent row. A row names the file it touches, its caller chain, its Shape sentence, the test that proves it as `path::name`, and its `Depends:` clause.

| ID | Requirement | Acceptance |
|---|---|---|
| `GAME-ITEMS-UNSTACK-R001` | **Split item stack.** The game splits an item stack into two stacks. Caller chain: `src/game/items/items/index.ts` -> `src/game/items/items/unstack/split.ts` -> `splitStack()`. Shape: `src/game/items/items/unstack/split.ts` exports `LookupItemDefinition`, `SplitResult`, `splitStack`, `getMaxSplit`, `splitHalf`; it holds the behaviour in one module and reuses no helper from another module. Depends: none. | `tests/game/items-unstack/split.test.ts::split_item_stack` (planned, unit): the row holds when this case passes. |
| `GAME-ITEMS-UNSTACK-R002` | **Confirm stack split.** The game shows confirmation for the stack split. Caller chain: `src/game/items/items/index.ts` -> `src/game/items/items/unstack/confirm.ts` -> `createSplitConfirmation()`. Shape: `src/game/items/items/unstack/confirm.ts` exports `SplitConfirmState`, `ConfirmSplitResult`, `createSplitConfirmation`, `confirmSplit`, `dismissSplit`; it holds the behaviour in one module and reuses no helper from another module. Depends: none. | `tests/game/items-unstack/confirm.test.ts::confirm_stack_split` (planned, unit): the row holds when this case passes. |
| `GAME-ITEMS-UNSTACK-R003` | **Remove partial stack.** The game removes a partial item stack from inventory. Caller chain: `src/game/items/items/index.ts` -> `src/game/items/items/unstack/remove.ts` -> `removePartialStack()`. Shape: `src/game/items/items/unstack/remove.ts` exports `RemoveResult`, `removePartialStack`, `removeAfterSplit`; it holds the behaviour in one module and reuses no helper from another module. Depends: none. | `tests/game/items-unstack/remove.test.ts::remove_partial_stack` (planned, unit): the row holds when this case passes. |
