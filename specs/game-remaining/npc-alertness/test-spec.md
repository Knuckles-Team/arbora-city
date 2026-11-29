# GAME-NPC-ALERTNESS — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-NPC-ALERTNESS-R001 | Contract | Set. | State is calm. | `npc-alertness/test-001.ts` |
| T-1002 | GAME-NPC-ALERTNESS-R002 | Contract | Set. | State is alert. | `npc-alertness/test-002.ts` |
| T-1003 | GAME-NPC-ALERTNESS-R003 | Contract | Set. | State is suspicious. | `npc-alertness/test-003.ts` |
| T-1004 | GAME-NPC-ALERTNESS-R004 | Contract | Transition. | State changed. | `npc-alertness/test-004.ts` |
| T-1005 | GAME-NPC-ALERTNESS-R005 | Contract | Return. | State is calm. | `npc-alertness/test-005.ts` |
