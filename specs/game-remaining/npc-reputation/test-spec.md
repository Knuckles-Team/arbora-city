# GAME-NPC-REPUTATION — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-NPC-REPUTATION-R001 | Contract | Define. | Trust defined. | `npc-reputation/test-001.ts` |
| T-1002 | GAME-NPC-REPUTATION-R002 | Contract | Increase. | Trust increased. | `npc-reputation/test-002.ts` |
| T-1003 | GAME-NPC-REPUTATION-R003 | Contract | Decrease. | Trust decreased. | `npc-reputation/test-003.ts` |
| T-1004 | GAME-NPC-REPUTATION-R004 | Contract | Query. | Level returned. | `npc-reputation/test-004.ts` |
| T-1005 | GAME-NPC-REPUTATION-R005 | Contract | Apply. | Effect applied. | `npc-reputation/test-005.ts` |
