# GAME-ECONOMY-MARKET — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-ECONOMY-MARKET-R001 | Unit | Exercise the behaviour of: Calculate item price. | The case passes and the game state matches the row. | `tests/game/economy-market/price.test.ts::calculate_item_price` (planned) |
| T-1002 | GAME-ECONOMY-MARKET-R002 | Unit | Exercise the behaviour of: Update supply. | The case passes and the game state matches the row. | `tests/game/economy-market/supply.test.ts::update_supply` (planned) |
| T-1003 | GAME-ECONOMY-MARKET-R003 | Unit | Exercise the behaviour of: Update demand. | The case passes and the game state matches the row. | `tests/game/economy-market/demand.test.ts::update_demand` (planned) |
| T-1004 | GAME-ECONOMY-MARKET-R004 | Unit | Exercise the behaviour of: Fluctuate prices. | The case passes and the game state matches the row. | `tests/game/economy-market/fluctuate.test.ts::fluctuate_prices` (planned) |
| T-1005 | GAME-ECONOMY-MARKET-R005 | Unit | Exercise the behaviour of: Track price history. | The case passes and the game state matches the row. | `tests/game/economy-market/history.test.ts::track_price_history` (planned) |
| T-1006 | GAME-ECONOMY-MARKET-R006 | Unit | Exercise the behaviour of: Find price trends. | The case passes and the game state matches the row. | `tests/game/economy-market/trends.test.ts::find_price_trends` (planned) |
| T-1007 | GAME-ECONOMY-MARKET-R007 | Unit | Exercise the behaviour of: Market event. | The case passes and the game state matches the row. | `tests/game/economy-market/event.test.ts::market_event` (planned) |
| T-1008 | GAME-ECONOMY-MARKET-R008 | Unit | Exercise the behaviour of: Display market prices. | The case passes and the game state matches the row. | `tests/game/economy-market/display.test.ts::display_market_prices` (planned) |
