# NPC — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | NPC-R001 | Contract | System initialized | Core operation succeeds | `tests/game/npc/test-001.test.ts` |
| T-1002 | NPC-R002 | Contract | Invalid input provided | Error is returned | `tests/game/npc/test-002.test.ts` |
| T-1003 | NPC-R003 | Contract | Error condition triggered | Error is handled gracefully | `tests/game/npc/test-003.test.ts` |
