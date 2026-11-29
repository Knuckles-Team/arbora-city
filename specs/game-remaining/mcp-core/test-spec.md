# GAME-MCP-CORE — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-MCP-CORE-R001 | Contract | Start server. | Server initialized. | `mcp-core/test-001.ts` |
| T-1002 | GAME-MCP-CORE-R002 | Contract | Register tool. | Tool listed in registry. | `mcp-core/test-002.ts` |
| T-1003 | GAME-MCP-CORE-R003 | Contract | Generate schema. | Schema matches function. | `mcp-core/test-003.ts` |
| T-1004 | GAME-MCP-CORE-R004 | Contract | Send JSON-RPC request. | Valid response returned. | `mcp-core/test-004.ts` |
