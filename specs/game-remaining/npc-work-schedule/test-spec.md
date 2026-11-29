# GAME-NPC-SCHEDULE — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-NPC-SCHEDULE-R001 | Contract | Define schedule. | Schedule created. | `npc-work-schedule/test-001.ts` |
| T-1002 | GAME-NPC-SCHEDULE-R002 | Contract | Assign work. | Location assigned. | `npc-work-schedule/test-002.ts` |
| T-1003 | GAME-NPC-SCHEDULE-R003 | Contract | Navigate. | NPC moves. | `npc-work-schedule/test-003.ts` |
| T-1004 | GAME-NPC-SCHEDULE-R004 | Contract | Follow time. | Schedule followed. | `npc-work-schedule/test-004.ts` |
| T-1005 | GAME-NPC-SCHEDULE-R005 | Contract | Skip. | Schedule skipped. | `npc-work-schedule/test-005.ts` |
| T-1006 | GAME-NPC-SCHEDULE-R006 | Contract | Randomize. | Schedule randomized. | `npc-work-schedule/test-006.ts` |
