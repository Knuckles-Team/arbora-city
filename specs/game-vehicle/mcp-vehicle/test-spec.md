# MCP_VEHICLE — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | MCP_VEHICLE-R001 | Contract | System initialized | Core operation succeeds | `mcp-vehicle/test-001.ts` |
| T-1002 | MCP_VEHICLE-R002 | Contract | Invalid input provided | Error is returned | `mcp-vehicle/test-002.ts` |
| T-1003 | MCP_VEHICLE-R003 | Contract | Error condition triggered | Error is handled gracefully | `mcp-vehicle/test-003.ts` |
