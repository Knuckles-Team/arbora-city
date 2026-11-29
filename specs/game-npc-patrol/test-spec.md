# GAME-NPC-PATROL — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-NPC-PATROL-R001 | Contract | Define. | Route defined. | `npc-patrol/test-001.ts` |
| T-1002 | GAME-NPC-PATROL-R002 | Contract | Navigate. | Navigation started. | `npc-patrol/test-002.ts` |
| T-1003 | GAME-NPC-PATROL-R003 | Contract | Pause. | NPC pauses. | `npc-patrol/test-003.ts` |
| T-1004 | GAME-NPC-PATROL-R004 | Contract | Loop. | Route loops. | `npc-patrol/test-004.ts` |
| T-1005 | GAME-NPC-PATROL-R005 | Contract | Interrupt. | Patrol interrupted. | `npc-patrol/test-005.ts` |
