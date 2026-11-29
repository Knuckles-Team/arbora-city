# GAME-NPC-SLEEP — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-NPC-SLEEP-R001 | Contract | Assign. | Bedroom assigned. | `npc-sleep/test-001.ts` |
| T-1002 | GAME-NPC-SLEEP-R002 | Contract | Initiate sleep. | Sleep initiated. | `npc-sleep/test-002.ts` |
| T-1003 | GAME-NPC-SLEEP-R003 | Contract | Animate. | Animation plays. | `npc-sleep/test-003.ts` |
| T-1004 | GAME-NPC-SLEEP-R004 | Contract | Wake. | NPC wakes. | `npc-sleep/test-004.ts` |
| T-1005 | GAME-NPC-SLEEP-R005 | Contract | Interrupt. | Sleep interrupted. | `npc-sleep/test-005.ts` |
| T-1006 | GAME-NPC-SLEEP-R006 | Contract | Navigate. | NPC moves to bed. | `npc-sleep/test-006.ts` |
