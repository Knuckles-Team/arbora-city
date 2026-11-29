# GAME-MCP-GAMEPLAY — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-MCP-GAMEPLAY-R001 | Contract | Call movement tool. | Player position changes. | `mcp-gameplay/test-001.ts` |
| T-1002 | GAME-MCP-GAMEPLAY-R002 | Contract | Call fire tool. | Shot registered. | `mcp-gameplay/test-002.ts` |
| T-1003 | GAME-MCP-GAMEPLAY-R003 | Contract | Call camera tool. | View angle changes. | `mcp-gameplay/test-003.ts` |
| T-1004 | GAME-MCP-GAMEPLAY-R004 | Contract | Call action tools. | State toggles correctly. | `mcp-gameplay/test-004.ts` |
