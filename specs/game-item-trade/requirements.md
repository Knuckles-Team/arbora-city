# GAME-ITEMS-TRADE — Requirements

Governing spec: [spec.md](spec.md).

Each row is one requirement. A child row `.n` is one verifiable part of its parent row. A row names the file it touches, its caller chain, its Shape sentence, the test that proves it as `path::name`, and its `Depends:` clause.

| ID | Requirement | Acceptance |
|---|---|---|
| `GAME-ITEMS-TRADE-R001` | **Initiate player trade.** The game initiates a trade between two players. Caller chain: `src/game/items/items/index.ts` -> `src/game/items/items/trade/initiate.ts` -> `initiateTrade()`. Shape: `src/game/items/items/trade/initiate.ts` exports `TradeSession`, `InitiateTradeResult`, `initiateTrade`, `isTradeValid`, `addOfferItem`; it holds the behaviour in one module and reuses no helper from another module. Depends: none. | `tests/game/item-trade/initiate.test.ts::initiate_player_trade` (planned, unit): the row holds when this case passes. |
| `GAME-ITEMS-TRADE-R002` | **Confirm player trade.** The game confirms a player's trade items. Caller chain: `src/game/items/items/index.ts` -> `src/game/items/items/trade/confirm.ts` -> `confirmTrade()`. Shape: `src/game/items/items/trade/confirm.ts` exports `TradeConfirmResult`, `confirmTrade`, `bothConfirmed`, `eitherConfirmed`; it holds the behaviour in one module and reuses no helper from another module. Depends: GAME-ITEMS-TRADE-R001. | `tests/game/item-trade/confirm.test.ts::confirm_player_trade` (planned, unit): the row holds when this case passes. |
| `GAME-ITEMS-TRADE-R003` | **Complete player trade.** The game completes the trade and updates inventories. Caller chain: `src/game/items/items/index.ts` -> `src/game/items/items/trade/complete.ts` -> `completeTrade()`. Shape: `src/game/items/items/trade/complete.ts` exports `TradeCompletionResult`, `completeTrade`, `rollbackTrade`; it reuses `bothConfirmed` from `src/game/items/items/trade/confirm.ts`. Depends: GAME-ITEMS-TRADE-R001, GAME-ITEMS-TRADE-R002. | `tests/game/item-trade/complete.test.ts::complete_player_trade` (planned, unit): the row holds when this case passes. |
