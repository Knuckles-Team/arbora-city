# GAME-DIALOGUE-CHOICES — Dialogue choice types, choice conditions, and choice consequences

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Dialogue Choices
Depends-on: [GAME-DIALOGUE-TREES](dialogue-trees/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Define a dialogue choice (Priority: P1)

The system the game defines a choice with text, conditions, and next node..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### User Story 2 — Choice rarity (Priority: P2)

The system the game controls choice availability frequency..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- When `!def` is true, `define.ts` takes the early exit `return null` and goes no further (R001).
- When `!instance` is true, `show.ts` takes the early exit `return false` and goes no further (R002).
- When `conditionIds.length === 0` is true, `evaluate.ts` takes the early exit `return true` and goes no further (R003).
- When `filters.length === 0` is true, `contextual.ts` takes the early exit `return choices` and goes no further (R008).

## Requirements

- **FR-001**: Define a dialogue choice.. Rows: `GAME-DIALOGUE-CHOICES-R001`.
- **FR-002**: Show available choices.. Rows: `GAME-DIALOGUE-CHOICES-R002`.
- **FR-003**: Evaluate choice conditions.. Rows: `GAME-DIALOGUE-CHOICES-R003`.
- **FR-004**: Execute choice consequences.. Rows: `GAME-DIALOGUE-CHOICES-R004`.
- **FR-005**: Choice type handling.. Rows: `GAME-DIALOGUE-CHOICES-R005`.
- **FR-006**: Choice rarity.. Rows: `GAME-DIALOGUE-CHOICES-R006`.
- **FR-007**: Disable used choices.. Rows: `GAME-DIALOGUE-CHOICES-R007`.
- **FR-008**: Contextual choices.. Rows: `GAME-DIALOGUE-CHOICES-R008`.

## Success Criteria

- **SC-001**: Define a dialogue choice.. Rows: `GAME-DIALOGUE-CHOICES-R001`.
- **SC-002**: Show available choices.. Rows: `GAME-DIALOGUE-CHOICES-R002`.
- **SC-003**: Evaluate choice conditions.. Rows: `GAME-DIALOGUE-CHOICES-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-DIALOGUE-CHOICES capability. No existing spec owns this behavior.

## Scope and interfaces

Ecosystem binding: NPC speech binds to the rule that dialogue is the agent's real output; the analogy row is `CITY-AGENTS-R007.2`.

Owned behavior: Choice system manages dialogue choices. The system handles choice types (dialogue, action, reject), condition evaluation, and consequence execution..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-DIALOGUE-CHOICES-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-DIALOGUE-CHOICES-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-DIALOGUE-CHOICES-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-DIALOGUE-CHOICES-R004 | Section 4 | T-1004 |  |
| FR-005 | GAME-DIALOGUE-CHOICES-R005 | Section 5 | T-1005 |  |
| FR-006 | GAME-DIALOGUE-CHOICES-R006 | Section 6 | T-1006 |  |
| FR-007 | GAME-DIALOGUE-CHOICES-R007 | Section 7 | T-1007 |  |
| FR-008 | GAME-DIALOGUE-CHOICES-R008 | Section 8 | T-1008 |  |
