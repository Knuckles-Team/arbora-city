# GAME-ITEMS-TRADE — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-ITEMS-TRADE-R001 | Unit | Exercise the behaviour of: Initiate player trade. | The case passes and the game state matches the row. | `tests/game/item-trade/initiate.test.ts::initiate_player_trade` (planned) |
| T-1002 | GAME-ITEMS-TRADE-R002 | Unit | Exercise the behaviour of: Confirm player trade. | The case passes and the game state matches the row. | `tests/game/item-trade/confirm.test.ts::confirm_player_trade` (planned) |
| T-1003 | GAME-ITEMS-TRADE-R003 | Unit | Exercise the behaviour of: Complete player trade. | The case passes and the game state matches the row. | `tests/game/item-trade/complete.test.ts::complete_player_trade` (planned) |
