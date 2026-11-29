# MCP_WORLD — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | MCP_WORLD-R001 | Contract | System initialized | Core operation succeeds | `mcp-world/test-001.ts` |
| T-1002 | MCP_WORLD-R002 | Contract | Invalid input provided | Error is returned | `mcp-world/test-002.ts` |
| T-1003 | MCP_WORLD-R003 | Contract | Error condition triggered | Error is handled gracefully | `mcp-world/test-003.ts` |
