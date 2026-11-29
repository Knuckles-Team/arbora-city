# GAME-NPC-DIALOGUE-COMBAT — Combat dialogue, alert calls, and combat banter

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Combat Dialogue
Depends-on: [GAME-NPC-AI](npc-ai/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Play combat alert (Priority: P1)

The system the game plays a combat alert sound from an npc..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### User Story 2 — Random combat dialogue (Priority: P2)

The system the game randomly selects combat dialogue from a pool..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- A request to play combat alert with a missing or invalid input is refused and leaves the game state unchanged (R001).
- A request to play attack command with a missing or invalid input is refused and leaves the game state unchanged (R002).
- A request to play retreat call with a missing or invalid input is refused and leaves the game state unchanged (R003).
- A request to play combat banter with a missing or invalid input is refused and leaves the game state unchanged (R004).

## Requirements

- **FR-001**: Play combat alert.. Rows: `GAME-NPC-DIALOGUE-COMBAT-R001`.
- **FR-002**: Play attack command.. Rows: `GAME-NPC-DIALOGUE-COMBAT-R002`.
- **FR-003**: Play retreat call.. Rows: `GAME-NPC-DIALOGUE-COMBAT-R003`.
- **FR-004**: Play combat banter.. Rows: `GAME-NPC-DIALOGUE-COMBAT-R004`.
- **FR-005**: Play death cry.. Rows: `GAME-NPC-DIALOGUE-COMBAT-R005`.
- **FR-006**: Random combat dialogue.. Rows: `GAME-NPC-DIALOGUE-COMBAT-R006`.

## Success Criteria

- **SC-001**: Play combat alert.. Rows: `GAME-NPC-DIALOGUE-COMBAT-R001`.
- **SC-002**: Play attack command.. Rows: `GAME-NPC-DIALOGUE-COMBAT-R002`.
- **SC-003**: Play retreat call.. Rows: `GAME-NPC-DIALOGUE-COMBAT-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-NPC-DIALOGUE-COMBAT capability. No existing spec owns this behavior.

## Scope and interfaces

Ecosystem binding: NPC speech binds to the rule that dialogue is the agent's real output; the analogy row is `CITY-AGENTS-R007.2`.

Owned behavior: Combat dialogue system manages NPC combat speech. The system handles alert calls, attack commands, retreat calls, banter, and combat mood response..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-NPC-DIALOGUE-COMBAT-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-NPC-DIALOGUE-COMBAT-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-NPC-DIALOGUE-COMBAT-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-NPC-DIALOGUE-COMBAT-R004 | Section 4 | T-1004 |  |
| FR-005 | GAME-NPC-DIALOGUE-COMBAT-R005 | Section 5 | T-1005 |  |
| FR-006 | GAME-NPC-DIALOGUE-COMBAT-R006 | Section 6 | T-1006 |  |
