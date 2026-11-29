# GAME-ITEMS-CONSUMABLES — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-ITEMS-CONSUMABLES-R001 | Contract | Define consumable. | Consumable created. | `items-consumables/test-001.ts` |
| T-1002 | GAME-ITEMS-CONSUMABLES-R002 | Contract | Use consumable. | Effect applied. | `items-consumables/test-002.ts` |
| T-1003 | GAME-ITEMS-CONSUMABLES-R003 | Contract | Track duration. | Duration tracked. | `items-consumables/test-003.ts` |
| T-1004 | GAME-ITEMS-CONSUMABLES-R004 | Contract | Buff ends. | Buff removed. | `items-consumables/test-004.ts` |
| T-1005 | GAME-ITEMS-CONSUMABLES-R005 | Contract | Stack buff. | Stack applied. | `items-consumables/test-005.ts` |
