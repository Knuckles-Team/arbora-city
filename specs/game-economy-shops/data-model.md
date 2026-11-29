# GAME-ECONOMY-SHOPS — Data model

Types this spec's rows add or use, by the file that owns them.

- `ShopDefinition` (interface) in `src/game/economy/economy/shops/define.ts`.
- `ShopType` (type) in `src/game/economy/economy/shops/define.ts`.
- `ShopLocation` (interface) in `src/game/economy/economy/shops/define.ts`.
- `ShopItem` (interface) in `src/game/economy/economy/shops/types.ts`.
- `PlacedShop` (interface) in `src/game/economy/economy/shops/place.ts`.
- `BuyResult` (interface) in `src/game/economy/economy/shops/buy.ts`.
- `SellResult` (interface) in `src/game/economy/economy/shops/sell.ts`.
- `RestockResult` (interface) in `src/game/economy/economy/shops/restock.ts`.
- `PriceUpdate` (interface) in `src/game/economy/economy/shops/prices.ts`.
- `InteractionPrompt` (interface) in `src/game/economy/economy/shops/prompt.ts`.
- Every record is plain data owned by `src/game/economy/economy/shops/`; no other module mutates it.
- A record is created by the row that defines it and read by the rows that depend on it.
