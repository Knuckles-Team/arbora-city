# GAME-NPC-TRADE — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-NPC-TRADE-R001 | Unit | Exercise the behaviour of: Open trade menu. | The case passes and the game state matches the row. | `tests/game/npc-trade/index.test.ts::open_trade_menu` (planned) |
| T-1002 | GAME-NPC-TRADE-R002 | Unit | Exercise the behaviour of: Select trade items. | The case passes and the game state matches the row. | `tests/game/npc-trade/select.test.ts::select_trade_items` (planned) |
| T-1003 | GAME-NPC-TRADE-R003 | Unit | Exercise the behaviour of: Calculate trade price. | The case passes and the game state matches the row. | `tests/game/npc-trade/price.test.ts::calculate_trade_price` (planned) |
| T-1004 | GAME-NPC-TRADE-R004 | Unit | Exercise the behaviour of: Complete trade. | The case passes and the game state matches the row. | `tests/game/npc-trade/complete.test.ts::complete_trade` (planned) |
| T-1005 | GAME-NPC-TRADE-R005 | Unit | Exercise the behaviour of: Cancel trade. | The case passes and the game state matches the row. | `tests/game/npc-trade/cancel.test.ts::cancel_trade` (planned) |
