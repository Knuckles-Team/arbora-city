# GAME-DIALOGUE-REACTIONS — NPC reaction system, mood tracking, and dialogue response variation

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Dialogue Reactions
Depends-on: [GAME-DIALOGUE-CHOICES](dialogue-choices/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Track NPC mood (Priority: P1)

The system the game tracks an npc's mood state during dialogue..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### User Story 2 — Play reaction sound (Priority: P2)

The system the game plays an npc sound for their reaction..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- When `level < MOOD_MIN` is true, `mood.ts` takes the early exit `return MOOD_MIN` and goes no further (R001).
- When `candidates.length === 0` is true, `select.ts` takes the early exit `return null` and goes no further (R002).
- When `choiceMeta === 0` is true, `modify.ts` takes the early exit `return null` and goes no further (R003).
- When `!history` is true, `display.ts` takes the early exit `return []` and goes no further (R004).

## Requirements

- **FR-001**: Track NPC mood.. Rows: `GAME-DIALOGUE-REACTIONS-R001`.
- **FR-002**: Select a reaction.. Rows: `GAME-DIALOGUE-REACTIONS-R002`.
- **FR-003**: Modify NPC mood.. Rows: `GAME-DIALOGUE-REACTIONS-R003`.
- **FR-004**: Show reaction text.. Rows: `GAME-DIALOGUE-REACTIONS-R004`.
- **FR-005**: Play reaction animation.. Rows: `GAME-DIALOGUE-REACTIONS-R005`.
- **FR-006**: Play reaction sound.. Rows: `GAME-DIALOGUE-REACTIONS-R006`.
- **FR-007**: Mood decay.. Rows: `GAME-DIALOGUE-REACTIONS-R007`.
- **FR-008**: Mood-based dialogue.. Rows: `GAME-DIALOGUE-REACTIONS-R008`.

## Success Criteria

- **SC-001**: Track NPC mood.. Rows: `GAME-DIALOGUE-REACTIONS-R001`.
- **SC-002**: Select a reaction.. Rows: `GAME-DIALOGUE-REACTIONS-R002`.
- **SC-003**: Modify NPC mood.. Rows: `GAME-DIALOGUE-REACTIONS-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-DIALOGUE-REACTIONS capability. No existing spec owns this behavior.

## Scope and interfaces

Ecosystem binding: NPC speech binds to the rule that dialogue is the agent's real output; the analogy row is `CITY-AGENTS-R007.2`.

Owned behavior: Reaction system manages NPC responses in dialogue. The system handles mood tracking, reaction selection, and response variation based on context..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-DIALOGUE-REACTIONS-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-DIALOGUE-REACTIONS-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-DIALOGUE-REACTIONS-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-DIALOGUE-REACTIONS-R004 | Section 4 | T-1004 |  |
| FR-005 | GAME-DIALOGUE-REACTIONS-R005 | Section 5 | T-1005 |  |
| FR-006 | GAME-DIALOGUE-REACTIONS-R006 | Section 6 | T-1006 |  |
| FR-007 | GAME-DIALOGUE-REACTIONS-R007 | Section 7 | T-1007 |  |
| FR-008 | GAME-DIALOGUE-REACTIONS-R008 | Section 8 | T-1008 |  |
