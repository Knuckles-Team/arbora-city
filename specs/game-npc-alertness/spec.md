# GAME-NPC-ALERTNESS — NPC alertness levels, alert state transitions, and alert behavior

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: NPC Alertness
Depends-on: [GAME-NPC-AI](npc-ai/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Set calm state (Priority: P1)

The system the game sets an npc to calm state..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- When `!state` is true, `suspicious.ts` takes the early exit `return false` and goes no further (R003).
- A request to set calm state with a missing or invalid input is refused and leaves the game state unchanged (R001).
- A request to set alert state with a missing or invalid input is refused and leaves the game state unchanged (R002).
- A request to set suspicious state with a missing or invalid input is refused and leaves the game state unchanged (R003).

## Requirements

- **FR-001**: Set calm state.. Rows: `GAME-NPC-ALERTNESS-R001`.
- **FR-002**: Set alert state.. Rows: `GAME-NPC-ALERTNESS-R002`.
- **FR-003**: Set suspicious state.. Rows: `GAME-NPC-ALERTNESS-R003`.
- **FR-004**: Transition calm to alert.. Rows: `GAME-NPC-ALERTNESS-R004`.
- **FR-005**: Return to calm.. Rows: `GAME-NPC-ALERTNESS-R005`.

## Success Criteria

- **SC-001**: Set calm state.. Rows: `GAME-NPC-ALERTNESS-R001`.
- **SC-002**: Set alert state.. Rows: `GAME-NPC-ALERTNESS-R002`.
- **SC-003**: Set suspicious state.. Rows: `GAME-NPC-ALERTNESS-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-NPC-ALERTNESS capability. No existing spec owns this behavior.

## Scope and interfaces

Ecosystem binding: NPCs bind to one inhabitant per registered agent; the analogy row is `CITY-AGENTS-R001`.

Owned behavior: Alertness system manages NPC alert states. The system handles alert levels, state transitions, alert behavior changes, and alert return to calm..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-NPC-ALERTNESS-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-NPC-ALERTNESS-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-NPC-ALERTNESS-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-NPC-ALERTNESS-R004 | Section 4 | T-1004 |  |
| FR-005 | GAME-NPC-ALERTNESS-R005 | Section 5 | T-1005 |  |
