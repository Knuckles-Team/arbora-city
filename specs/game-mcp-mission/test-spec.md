# GAME-MCP-MISSION — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-MCP-MISSION-R001 | Unit | Exercise the behaviour of: Core functionality operates correctly. | The case passes and the game state matches the row. | `tests/game/mcp-mission/core-functionality-operates.test.ts::core_functionality_operates_correctly` (planned) |
| T-1002 | GAME-MCP-MISSION-R002 | Unit | Exercise the behaviour of: Input validation rejects invalid data. | The case passes and the game state matches the row. | `tests/game/mcp-mission/input-validation-rejects.test.ts::input_validation_rejects_invalid_data` (planned) |
| T-1003 | GAME-MCP-MISSION-R003 | Unit | Exercise the behaviour of: Error handling returns appropriate errors. | The case passes and the game state matches the row. | `tests/game/mcp-mission/error-handling-returns.test.ts::error_handling_returns_appropriate_errors` (planned) |
