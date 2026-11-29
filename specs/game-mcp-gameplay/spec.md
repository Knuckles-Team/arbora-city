# GAME-MCP-GAMEPLAY — All FPS controls, movement, shooting, camera via MCP tools

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: MCP Gameplay
Depends-on: [GAME-MCP-CORE](mcp-core/spec.md)
References: [GAME-FPS-CONTROLS](../fps-controls/spec.md).

## User Scenarios & Testing

### User Story 1 — Control player via MCP (Priority: P1)

AI agents and remote clients control FPS gameplay through MCP tool calls.

**Acceptance Scenarios**:

1. **Given** the MCP server is running, **When** a movement tool is called, **Then** the player character moves.
2. **Given** the player is armed, **When** the fire tool is called, **Then** a shot is fired.
3. **Given** camera tools are available, **When** called, **Then** the view direction changes.

## Requirements

- **FR-001**: Expose movement control tools via MCP.. Rows: `GAME-MCP-GAMEPLAY-R001`.
- **FR-002**: Expose shooting tools via MCP.. Rows: `GAME-MCP-GAMEPLAY-R002`.
- **FR-003**: Expose camera control tools via MCP.. Rows: `GAME-MCP-GAMEPLAY-R003`.
- **FR-004**: Expose crouch, jump, and sprint tools via MCP.. Rows: `GAME-MCP-GAMEPLAY-R004`.

## Success Criteria

- **SC-001**: Movement tool changes position.. Rows: `GAME-MCP-GAMEPLAY-R001.1`.
- **SC-002**: Fire tool fires a shot.. Rows: `GAME-MCP-GAMEPLAY-R002.1`.
- **SC-003**: Camera tool changes view angle.. Rows: `GAME-MCP-GAMEPLAY-R003.1`.
- **SC-004**: Crouch, jump, sprint tools toggle correctly.. Rows: `GAME-MCP-GAMEPLAY-R004.1`.

## Assumptions

Game FPS system is already running. MCP tools call existing game logic.

## Why a new spec

This spec owns GAME-MCP-GAMEPLAY capability. No existing spec exposes FPS controls through MCP.

## Scope and interfaces

Owned behavior: MCP gameplay module exposes all FPS controls—movement, shooting, camera, crouch, jump, and sprint—as MCP tools..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-MCP-GAMEPLAY-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-MCP-GAMEPLAY-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-MCP-GAMEPLAY-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-MCP-GAMEPLAY-R004 | Section 4 | T-1004 |  |

A question that blocks a row carries the marker [NEEDS CLARIFICATION: <question>] in this file.
