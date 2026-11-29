# GAME-NPC-MEMORY — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-NPC-MEMORY-R001 | Contract | Store. | Memory stored. | `npc-memory/test-001.ts` |
| T-1002 | GAME-NPC-MEMORY-R002 | Contract | Retrieve. | Memory retrieved. | `npc-memory/test-002.ts` |
| T-1003 | GAME-NPC-MEMORY-R003 | Contract | Decay. | Memory decayed. | `npc-memory/test-003.ts` |
| T-1004 | GAME-NPC-MEMORY-R004 | Contract | Associate. | Memories associated. | `npc-memory/test-004.ts` |
| T-1005 | GAME-NPC-MEMORY-R005 | Contract | Modify. | Behavior modified. | `npc-memory/test-005.ts` |
| T-1006 | GAME-NPC-MEMORY-R006 | Contract | Delete. | Memory deleted. | `npc-memory/test-006.ts` |
