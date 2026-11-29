# GAME-ECONOMY-BLACKMARKET — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-ECONOMY-BLACKMARKET-R001 | Unit | Exercise the behaviour of: Define a black market shop. | The case passes and the game state matches the row. | `tests/game/economy-blackmarket/define.test.ts::define_a_black_market_shop` (planned) |
| T-1002 | GAME-ECONOMY-BLACKMARKET-R002 | Unit | Exercise the behaviour of: Sell illegal items. | The case passes and the game state matches the row. | `tests/game/economy-blackmarket/sell.test.ts::sell_illegal_items` (planned) |
| T-1003 | GAME-ECONOMY-BLACKMARKET-R003 | Unit | Exercise the behaviour of: Buy restricted items. | The case passes and the game state matches the row. | `tests/game/economy-blackmarket/buy.test.ts::buy_restricted_items` (planned) |
| T-1004 | GAME-ECONOMY-BLACKMARKET-R004 | Unit | Exercise the behaviour of: Mark up prices. | The case passes and the game state matches the row. | `tests/game/economy-blackmarket/markup.test.ts::mark_up_prices` (planned) |
| T-1005 | GAME-ECONOMY-BLACKMARKET-R005 | Unit | Exercise the behaviour of: Increase wanted level. | The case passes and the game state matches the row. | `tests/game/economy-blackmarket/wanted.test.ts::increase_wanted_level` (planned) |
| T-1006 | GAME-ECONOMY-BLACKMARKET-R006 | Unit | Exercise the behaviour of: Hide shop location. | The case passes and the game state matches the row. | `tests/game/economy-blackmarket/hide.test.ts::hide_shop_location` (planned) |
