# GAME-NPC-INVENTORY — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-NPC-INVENTORY-R001 | Contract | Equip. | Items equipped. | `npc-inventory/test-001.ts` |
| T-1002 | GAME-NPC-INVENTORY-R002 | Contract | Drop. | Items dropped. | `npc-inventory/test-002.ts` |
| T-1003 | GAME-NPC-INVENTORY-R003 | Contract | Loot. | Items looted. | `npc-inventory/test-003.ts` |
| T-1004 | GAME-NPC-INVENTORY-R004 | Contract | Search. | Search performed. | `npc-inventory/test-004.ts` |
| T-1005 | GAME-NPC-INVENTORY-R005 | Contract | Assign. | Items assigned. | `npc-inventory/test-005.ts` |
