# GAME-MCP-MULTIPLEXER — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-MCP-MULTIPLEXER-R001 | Unit | Exercise the behaviour of: Route MCP tool calls to correct module. | The case passes and the game state matches the row. | `tests/game/mcp-multiplexer/router.test.ts::route_mcp_tool_calls_to_correct_module` (planned) |
| T-1002 | GAME-MCP-MULTIPLEXER-R002 | Unit | Exercise the behaviour of: Compose multiple MCP tools into a workflow. | The case passes and the game state matches the row. | `tests/game/mcp-multiplexer/composer.test.ts::compose_multiple_mcp_tools_into_a_workflow` (planned) |
| T-1003 | GAME-MCP-MULTIPLEXER-R003 | Unit | Exercise the behaviour of: Execute independent tools in parallel. | The case passes and the game state matches the row. | `tests/game/mcp-multiplexer/parallel.test.ts::execute_independent_tools_in_parallel` (planned) |
