# NPC — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | NPC-R001 | Contract | System initialized | Core operation succeeds | `npc/test-001.ts` |
| T-1002 | NPC-R002 | Contract | Invalid input provided | Error is returned | `npc/test-002.ts` |
| T-1003 | NPC-R003 | Contract | Error condition triggered | Error is handled gracefully | `npc/test-003.ts` |
