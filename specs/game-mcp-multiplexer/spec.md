# GAME-MCP-MULTIPLEXER — Tool routing, cross-tool composition, parallel execution

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: MCP Multiplexer
Depends-on: [GAME-MCP-CORE](mcp-core/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Route MCP tool calls (Priority: P1)

The game routes MCP tool calls to the correct tool module.

**Acceptance Scenarios**:

1. **Given** tools are registered, **When** a tool call arrives, **Then** it is routed to the correct handler.
2. **Given** multiple independent tools, **When** called together, **Then** they execute in parallel.
3. **Given** a composed workflow, **When** invoked, **Then** steps execute in order.

### Edge Cases

- When `router.routingTable[toolName]` is true, `router.ts` takes the early exit `return router.routingTable[toolName]` and goes no further (R001).
- When `!step` is true, `composer.ts` takes the early exit `return false` and goes no further (R002).
- When `step.dependsOn && step.dependsOn.length > 0` is true, `parallel.ts` takes the early exit `return false` and goes no further (R003).
- A request to route mcp tool calls to correct module with a missing or invalid input is refused and leaves the game state unchanged (R001).

## Requirements

- **FR-001**: Route MCP tool calls to correct module.. Rows: `GAME-MCP-MULTIPLEXER-R001`.
- **FR-002**: Compose multiple MCP tools into a workflow.. Rows: `GAME-MCP-MULTIPLEXER-R002`.
- **FR-003**: Execute independent tools in parallel.. Rows: `GAME-MCP-MULTIPLEXER-R003`.

## Success Criteria

- **SC-001**: Tool routing succeeds.. Rows: `GAME-MCP-MULTIPLEXER-R001`.
- **SC-002**: Composed workflow runs all steps.. Rows: `GAME-MCP-MULTIPLEXER-R002`.
- **SC-003**: Parallel tools execute concurrently.. Rows: `GAME-MCP-MULTIPLEXER-R003`.

## Assumptions

No external MCP service dependencies at MVP.
The multiplexer runs within the game runtime.

## Why a new spec

This spec owns GAME-MCP-MULTIPLEXER capability. No existing spec owns this behavior.

## Scope and interfaces

Play. This spec is game play only and binds to no ecosystem row.

Owned behavior: Multiplexer routes MCP tool calls, composes cross-tool workflows, and executes independent tools in parallel..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-MCP-MULTIPLEXER-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-MCP-MULTIPLEXER-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-MCP-MULTIPLEXER-R003 | Section 3 | T-1003 |  |
