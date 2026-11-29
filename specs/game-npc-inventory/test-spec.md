# GAME-NPC-INVENTORY — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-NPC-INVENTORY-R001 | Integration | Exercise the behaviour of: Equip NPC items. | The case passes and the game state matches the row. | `tests/game/npc/test-inventory.test.ts::Equip items should equip items on NPC` |
| T-1002 | GAME-NPC-INVENTORY-R002 | Integration | Exercise the behaviour of: Drop NPC items. | The case passes and the game state matches the row. | `tests/game/npc/test-inventory.test.ts::Drop items should drop an item` |
| T-1003 | GAME-NPC-INVENTORY-R003 | Integration | Exercise the behaviour of: Loot an NPC. | The case passes and the game state matches the row. | `tests/game/npc/test-inventory.test.ts::Loot from NPC should loot NPC inventory` |
| T-1004 | GAME-NPC-INVENTORY-R004 | Integration | Exercise the behaviour of: Search NPC. | The case passes and the game state matches the row. | `tests/game/npc/test-inventory.test.ts::Search NPC should search NPC inventory` |
| T-1005 | GAME-NPC-INVENTORY-R005 | Integration | Exercise the behaviour of: NPC item variety. | The case passes and the game state matches the row. | `tests/game/npc/test-inventory.test.ts::Item variety should assign varied items to NPC` |
