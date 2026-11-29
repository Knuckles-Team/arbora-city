# GAME-ECONOMY-CURRENCY — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-ECONOMY-CURRENCY-R001 | Unit | Exercise the behaviour of: Create a player wallet. | The case passes and the game state matches the row. | `tests/game/economy-currency/create.test.ts::create_a_player_wallet` (planned) |
| T-1002 | GAME-ECONOMY-CURRENCY-R002 | Unit | Exercise the behaviour of: Query wallet balance. | The case passes and the game state matches the row. | `tests/game/economy-currency/query.test.ts::query_wallet_balance` (planned) |
| T-1003 | GAME-ECONOMY-CURRENCY-R003 | Unit | Exercise the behaviour of: Add money to wallet. | The case passes and the game state matches the row. | `tests/game/economy-currency/add.test.ts::add_money_to_wallet` (planned) |
| T-1004 | GAME-ECONOMY-CURRENCY-R004 | Unit | Exercise the behaviour of: Remove money from wallet. | The case passes and the game state matches the row. | `tests/game/economy-currency/remove.test.ts::remove_money_from_wallet` (planned) |
| T-1005 | GAME-ECONOMY-CURRENCY-R005 | Unit | Exercise the behaviour of: Transfer money between players. | The case passes and the game state matches the row. | `tests/game/economy-currency/transfer.test.ts::transfer_money_between_players` (planned) |
| T-1006 | GAME-ECONOMY-CURRENCY-R006 | Unit | Exercise the behaviour of: Spend money. | The case passes and the game state matches the row. | `tests/game/economy-currency/spend.test.ts::spend_money` (planned) |
| T-1007 | GAME-ECONOMY-CURRENCY-R007 | Unit | Exercise the behaviour of: Earn money. | The case passes and the game state matches the row. | `tests/game/economy-currency/earn.test.ts::earn_money` (planned) |
| T-1008 | GAME-ECONOMY-CURRENCY-R008 | Unit | Exercise the behaviour of: Transfer history. | The case passes and the game state matches the row. | `tests/game/economy-currency/history.test.ts::transfer_history` (planned) |
