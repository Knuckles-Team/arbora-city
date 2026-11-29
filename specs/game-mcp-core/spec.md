# GAME-MCP-CORE — MCP server host, tool registration, schema generation, JSON-RPC protocol

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: MCP Core
Depends-on: [GAME-PLATFORM](../platform/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Register MCP tools (Priority: P1)

The game exposes gameplay capabilities as MCP tools through a JSON-RPC server.

**Acceptance Scenarios**:

1. **Given** the MCP server is initialized, **When** tools are registered, **Then** they are discoverable via MCP.
2. **Given** tools are registered, **When** an MCP client calls a tool, **Then** the tool executes and returns a result.
3. **Given** a malformed request arrives, **When** the server processes it, **Then** it returns an error response.

### Edge Cases

- When `value === null` is true, `schema.ts` takes the early exit `return 'null'` and goes no further (R003).
- A request to host an mcp json-rpc server with a missing or invalid input is refused and leaves the game state unchanged (R001).
- A request to register mcp tools dynamically with a missing or invalid input is refused and leaves the game state unchanged (R002).
- A request to generate json schemas for tool parameters with a missing or invalid input is refused and leaves the game state unchanged (R003).

## Requirements

- **FR-001**: Host an MCP JSON-RPC server.. Rows: `GAME-MCP-CORE-R001`.
- **FR-002**: Register MCP tools dynamically.. Rows: `GAME-MCP-CORE-R002`.
- **FR-003**: Generate JSON schemas for tool parameters.. Rows: `GAME-MCP-CORE-R003`.
- **FR-004**: Handle JSON-RPC requests and responses.. Rows: `GAME-MCP-CORE-R004`.

## Success Criteria

- **SC-001**: MCP server starts.. Rows: `GAME-MCP-CORE-R001`.
- **SC-002**: Tools are listed on registration.. Rows: `GAME-MCP-CORE-R002`.
- **SC-003**: Schema generation matches tool signatures.. Rows: `GAME-MCP-CORE-R003`.
- **SC-004**: JSON-RPC round-trip succeeds.. Rows: `GAME-MCP-CORE-R004`.

## Assumptions

No external MCP service dependencies at MVP.
The server runs within the game runtime context.

## Why a new spec

This spec owns GAME-MCP-CORE capability. No existing spec owns this behavior.

## Scope and interfaces

Play. This spec is game play only and binds to no ecosystem row.

Owned behavior: MCP core provides the server host, tool registration registry, JSON schema generation, and JSON-RPC protocol handling. The system handles MCP tool lifecycle, request parsing, and response serialization..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-MCP-CORE-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-MCP-CORE-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-MCP-CORE-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-MCP-CORE-R004 | Section 4 | T-1004 |  |
