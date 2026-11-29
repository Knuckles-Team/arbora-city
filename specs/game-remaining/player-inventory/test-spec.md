# GAME-PLAYER-INVENTORY — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-PLAYER-INVENTORY-R001 | Contract | Load inventory. | Inventory loaded. | `player-inventory/test-001.ts` |
| T-1002 | GAME-PLAYER-INVENTORY-R002 | Contract | Add an item. | Item added to inventory. | `player-inventory/test-002.ts` |
| T-1003 | GAME-PLAYER-INVENTORY-R003 | Contract | Remove an item. | Item removed. | `player-inventory/test-003.ts` |
| T-1004 | GAME-PLAYER-INVENTORY-R004 | Contract | Equip an item. | Item equipped. | `player-inventory/test-004.ts` |
| T-1005 | GAME-PLAYER-INVENTORY-R005 | Contract | Unequip an item. | Item moved back to inventory. | `player-inventory/test-005.ts` |
| T-1006 | GAME-PLAYER-INVENTORY-R006 | Contract | Display inventory. | Inventory shown on screen. | `player-inventory/test-006.ts` |
| T-1007 | GAME-PLAYER-INVENTORY-R007 | Contract | Search for item. | Matching items listed. | `player-inventory/test-007.ts` |
| T-1008 | GAME-PLAYER-INVENTORY-R008 | Contract | Move item between slots. | Item moved to new slot. | `player-inventory/test-008.ts` |
