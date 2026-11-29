# GAME-ECONOMY-AUCTIONS — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-ECONOMY-AUCTIONS-R001 | Unit | Exercise the behaviour of: Create an auction. | The case passes and the game state matches the row. | `tests/game/economy-auctions/create.test.ts::create_an_auction` (planned) |
| T-1002 | GAME-ECONOMY-AUCTIONS-R002 | Unit | Exercise the behaviour of: Place a bid. | The case passes and the game state matches the row. | `tests/game/economy-auctions/bid.test.ts::place_a_bid` (planned) |
| T-1003 | GAME-ECONOMY-AUCTIONS-R003 | Unit | Exercise the behaviour of: Track auction timer. | The case passes and the game state matches the row. | `tests/game/economy-auctions/timer.test.ts::track_auction_timer` (planned) |
| T-1004 | GAME-ECONOMY-AUCTIONS-R004 | Unit | Exercise the behaviour of: Complete an auction. | The case passes and the game state matches the row. | `tests/game/economy-auctions/complete.test.ts::complete_an_auction` (planned) |
| T-1005 | GAME-ECONOMY-AUCTIONS-R005 | Unit | Exercise the behaviour of: Deliver auction item. | The case passes and the game state matches the row. | `tests/game/economy-auctions/deliver.test.ts::deliver_auction_item` (planned) |
| T-1006 | GAME-ECONOMY-AUCTIONS-R006 | Unit | Exercise the behaviour of: Transfer auction money. | The case passes and the game state matches the row. | `tests/game/economy-auctions/transfer.test.ts::transfer_auction_money` (planned) |
