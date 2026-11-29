# GAME-MCP-CORE — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-MCP-CORE-R001 | Unit | Exercise the behaviour of: Host an MCP JSON-RPC server. | The case passes and the game state matches the row. | `tests/game/mcp-core/server.test.ts::host_an_mcp_json_rpc_server` (planned) |
| T-1002 | GAME-MCP-CORE-R002 | Unit | Exercise the behaviour of: Register MCP tools dynamically. | The case passes and the game state matches the row. | `tests/game/mcp-core/registry.test.ts::register_mcp_tools_dynamically` (planned) |
| T-1003 | GAME-MCP-CORE-R003 | Unit | Exercise the behaviour of: Generate JSON schemas for tool parameters. | The case passes and the game state matches the row. | `tests/game/mcp-core/schema.test.ts::generate_json_schemas_for_tool_parameters` (planned) |
| T-1004 | GAME-MCP-CORE-R004 | Unit | Exercise the behaviour of: Handle JSON-RPC requests and responses. | The case passes and the game state matches the row. | `tests/game/mcp-core/jsonrpc.test.ts::handle_json_rpc_requests_and_responses` (planned) |
