# GAME-NPC-REPUTATION — NPC reputation system, trust levels, and faction reputation

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: NPC Reputation
Depends-on: [GAME-NPC-AI](npc-ai/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Define a trust level (Priority: P1)

The system the game defines trust levels for an npc..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

## Requirements

- **FR-001**: Define a trust level.. Rows: `GAME-NPC-REPUTATION-R001`.
- **FR-002**: Increase trust.. Rows: `GAME-NPC-REPUTATION-R002`.
- **FR-003**: Decrease trust.. Rows: `GAME-NPC-REPUTATION-R003`.
- **FR-004**: Query trust level.. Rows: `GAME-NPC-REPUTATION-R004`.
- **FR-005**: Apply reputation effect.. Rows: `GAME-NPC-REPUTATION-R005`.

## Success Criteria

- **SC-001**: Define a trust level.. Rows: `GAME-NPC-REPUTATION-R001.1`.
- **SC-002**: Increase trust.. Rows: `GAME-NPC-REPUTATION-R002.1`.
- **SC-003**: Decrease trust.. Rows: `GAME-NPC-REPUTATION-R003.1`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-NPC-REPUTATION capability. No existing spec owns this behavior.

## Scope and interfaces

Owned behavior: Reputation system manages NPC trust. The system handles trust levels per NPC, reputation scoring, faction reputation, and reputation effects..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-NPC-REPUTATION-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-NPC-REPUTATION-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-NPC-REPUTATION-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-NPC-REPUTATION-R004 | Section 4 | T-1004 |  |
| FR-005 | GAME-NPC-REPUTATION-R005 | Section 5 | T-1005 |  |

A question that blocks a row carries the marker [NEEDS CLARIFICATION: <question>] in this file.
