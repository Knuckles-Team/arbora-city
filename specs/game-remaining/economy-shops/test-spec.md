# GAME-ECONOMY-SHOPS — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-ECONOMY-SHOPS-R001 | Contract | Define shop. | Shop type created. | `economy-shops/test-001.ts` |
| T-1002 | GAME-ECONOMY-SHOPS-R002 | Contract | Place shop. | Shop placed on map. | `economy-shops/test-002.ts` |
| T-1003 | GAME-ECONOMY-SHOPS-R003 | Contract | Buy item. | Item purchased. | `economy-shops/test-003.ts` |
| T-1004 | GAME-ECONOMY-SHOPS-R004 | Contract | Sell item. | Item sold. | `economy-shops/test-004.ts` |
| T-1005 | GAME-ECONOMY-SHOPS-R005 | Contract | Query shop. | Inventory returned. | `economy-shops/test-005.ts` |
| T-1006 | GAME-ECONOMY-SHOPS-R006 | Contract | Restock shop. | Inventory restocked. | `economy-shops/test-006.ts` |
| T-1007 | GAME-ECONOMY-SHOPS-R007 | Contract | Set prices. | Prices updated. | `economy-shops/test-007.ts` |
| T-1008 | GAME-ECONOMY-SHOPS-R008 | Contract | Approach shop. | Prompt shown. | `economy-shops/test-008.ts` |
