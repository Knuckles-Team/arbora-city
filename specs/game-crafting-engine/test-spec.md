# GAME-CRAFTING-ENGINE — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-CRAFTING-ENGINE-R001 | Contract | Start craft. | Craft started. | `crafting-engine/test-001.ts` |
| T-1002 | GAME-CRAFTING-ENGINE-R002 | Contract | Track progress. | Progress tracked. | `crafting-engine/test-002.ts` |
| T-1003 | GAME-CRAFTING-ENGINE-R003 | Contract | Craft finishes. | Item granted. | `crafting-engine/test-003.ts` |
| T-1004 | GAME-CRAFTING-ENGINE-R004 | Contract | Cancel craft. | Craft cancelled. | `crafting-engine/test-004.ts` |
| T-1005 | GAME-CRAFTING-ENGINE-R005 | Contract | Batch craft. | Multiple items crafted. | `crafting-engine/test-005.ts` |
| T-1006 | GAME-CRAFTING-ENGINE-R006 | Contract | Complete craft. | Ingredients consumed. | `crafting-engine/test-006.ts` |
| T-1007 | GAME-CRAFTING-ENGINE-R007 | Contract | Craft at station. | Craft allowed. | `crafting-engine/test-007.ts` |
| T-1008 | GAME-CRAFTING-ENGINE-R008 | Contract | Use boost. | Craft time reduced. | `crafting-engine/test-008.ts` |
