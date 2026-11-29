# GAME-MCP-MULTIPLEXER — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-MCP-MULTIPLEXER-R001 | Contract | Route a tool call. | Correct module receives call. | `mcp-multiplexer/test-001.ts` |
| T-1002 | GAME-MCP-MULTIPLEXER-R002 | Contract | Compose tools. | Workflow executes all steps. | `mcp-multiplexer/test-002.ts` |
| T-1003 | GAME-MCP-MULTIPLEXER-R003 | Contract | Execute in parallel. | Independent tools run concurrently. | `mcp-multiplexer/test-003.ts` |
