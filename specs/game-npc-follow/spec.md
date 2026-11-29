# GAME-NPC-FOLLOW — NPC follow command, follow distance, and follow behavior

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: NPC Follow
Depends-on: [GAME-NPC-AI](npc-ai/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Command follow (Priority: P1)

The system the game commands an npc to follow..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- A request to command follow with a missing or invalid input is refused and leaves the game state unchanged (R001).
- A request to set follow distance with a missing or invalid input is refused and leaves the game state unchanged (R002).
- A request to stop following with a missing or invalid input is refused and leaves the game state unchanged (R003).
- A request to wait command with a missing or invalid input is refused and leaves the game state unchanged (R004).

## Requirements

- **FR-001**: Command follow.. Rows: `GAME-NPC-FOLLOW-R001`.
- **FR-002**: Set follow distance.. Rows: `GAME-NPC-FOLLOW-R002`.
- **FR-003**: Stop following.. Rows: `GAME-NPC-FOLLOW-R003`.
- **FR-004**: Wait command.. Rows: `GAME-NPC-FOLLOW-R004`.
- **FR-005**: Stay at location.. Rows: `GAME-NPC-FOLLOW-R005`.

## Success Criteria

- **SC-001**: Command follow.. Rows: `GAME-NPC-FOLLOW-R001`.
- **SC-002**: Set follow distance.. Rows: `GAME-NPC-FOLLOW-R002`.
- **SC-003**: Stop following.. Rows: `GAME-NPC-FOLLOW-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-NPC-FOLLOW capability. No existing spec owns this behavior.

## Scope and interfaces

Ecosystem binding: NPCs bind to one inhabitant per registered agent; the analogy row is `CITY-AGENTS-R001`.

Owned behavior: Follow system manages NPC follow behavior. The system handles follow commands, follow distance, follow formation, and follow stopping..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-NPC-FOLLOW-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-NPC-FOLLOW-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-NPC-FOLLOW-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-NPC-FOLLOW-R004 | Section 4 | T-1004 |  |
| FR-005 | GAME-NPC-FOLLOW-R005 | Section 5 | T-1005 |  |
