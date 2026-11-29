# GAME-NPC-DIALOGUE-AMBIENT — Ambient NPC dialogue, background conversations, and idle chatter

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: NPC Ambient Dialogue
Depends-on: [GAME-DIALOGUE-TREES](dialogue-trees/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Define ambient dialogue (Priority: P1)

The system the game defines an ambient dialogue type..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- When `lines.length === 0` is true, `random.ts` takes the early exit `return null` and goes no further (R004).
- When `!entry` is true, `cooldown.ts` takes the early exit `return true` and goes no further (R005).
- A request to define ambient dialogue with a missing or invalid input is refused and leaves the game state unchanged (R001).
- A request to play ambient chatter with a missing or invalid input is refused and leaves the game state unchanged (R002).

## Requirements

- **FR-001**: Define ambient dialogue.. Rows: `GAME-NPC-DIALOGUE-AMBIENT-R001`.
- **FR-002**: Play ambient chatter.. Rows: `GAME-NPC-DIALOGUE-AMBIENT-R002`.
- **FR-003**: Nearby conversation.. Rows: `GAME-NPC-DIALOGUE-AMBIENT-R003`.
- **FR-004**: Random dialogue selection.. Rows: `GAME-NPC-DIALOGUE-AMBIENT-R004`.
- **FR-005**: Dialogue cooldown.. Rows: `GAME-NPC-DIALOGUE-AMBIENT-R005`.

## Success Criteria

- **SC-001**: Define ambient dialogue.. Rows: `GAME-NPC-DIALOGUE-AMBIENT-R001`.
- **SC-002**: Play ambient chatter.. Rows: `GAME-NPC-DIALOGUE-AMBIENT-R002`.
- **SC-003**: Nearby conversation.. Rows: `GAME-NPC-DIALOGUE-AMBIENT-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-NPC-DIALOGUE-AMBIENT capability. No existing spec owns this behavior.

## Scope and interfaces

Ecosystem binding: NPC speech binds to the rule that dialogue is the agent's real output; the analogy row is `CITY-AGENTS-R007.2`.

Owned behavior: Ambient dialogue system manages NPC background conversations. The system handles ambient dialogue trees, random idle chatter, nearby NPC conversations, and ambient speech timing..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-NPC-DIALOGUE-AMBIENT-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-NPC-DIALOGUE-AMBIENT-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-NPC-DIALOGUE-AMBIENT-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-NPC-DIALOGUE-AMBIENT-R004 | Section 4 | T-1004 |  |
| FR-005 | GAME-NPC-DIALOGUE-AMBIENT-R005 | Section 5 | T-1005 |  |
