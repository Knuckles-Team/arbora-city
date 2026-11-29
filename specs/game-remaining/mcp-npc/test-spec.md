# MCP_NPC — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | MCP_NPC-R001 | Contract | System initialized | Core operation succeeds | `mcp-npc/test-001.ts` |
| T-1002 | MCP_NPC-R002 | Contract | Invalid input provided | Error is returned | `mcp-npc/test-002.ts` |
| T-1003 | MCP_NPC-R003 | Contract | Error condition triggered | Error is handled gracefully | `mcp-npc/test-003.ts` |
