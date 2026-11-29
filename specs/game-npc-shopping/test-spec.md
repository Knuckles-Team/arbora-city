# GAME-NPC-SHOPPING — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-NPC-SHOPPING-R001 | Unit | Exercise the behaviour of: Visit a shop. | The case passes and the game state matches the row. | `tests/game/npc-shopping/index.test.ts::visit_a_shop` (planned) |
| T-1002 | GAME-NPC-SHOPPING-R002 | Unit | Exercise the behaviour of: Browse shop items. | The case passes and the game state matches the row. | `tests/game/npc-shopping/browse.test.ts::browse_shop_items` (planned) |
| T-1003 | GAME-NPC-SHOPPING-R003 | Unit | Exercise the behaviour of: Buy an item. | The case passes and the game state matches the row. | `tests/game/npc-shopping/buy.test.ts::buy_an_item` (planned) |
| T-1004 | GAME-NPC-SHOPPING-R004 | Unit | Exercise the behaviour of: Spend NPC money. | The case passes and the game state matches the row. | `tests/game/npc-shopping/spend.test.ts::spend_npc_money` (planned) |
| T-1005 | GAME-NPC-SHOPPING-R005 | Unit | Exercise the behaviour of: Carry purchased items. | The case passes and the game state matches the row. | `tests/game/npc-shopping/carry.test.ts::carry_purchased_items` (planned) |
| T-1006 | GAME-NPC-SHOPPING-R006 | Unit | Exercise the behaviour of: Random shop selection. | The case passes and the game state matches the row. | `tests/game/npc-shopping/random.test.ts::random_shop_selection` (planned) |
