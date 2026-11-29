# GAME-NPC-FLEE — NPC flee trigger, flee pathfinding, and flee destination

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: NPC Flee
Depends-on: [GAME-NPC-AI](npc-ai/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Trigger NPC flee (Priority: P1)

The system the game triggers an npc to flee..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- A request to trigger npc flee with a missing or invalid input is refused and leaves the game state unchanged (R001).
- A request to calculate flee path with a missing or invalid input is refused and leaves the game state unchanged (R002).
- A request to select flee destination with a missing or invalid input is refused and leaves the game state unchanged (R003).
- A request to stop flee on threat removed with a missing or invalid input is refused and leaves the game state unchanged (R004).

## Requirements

- **FR-001**: Trigger NPC flee.. Rows: `GAME-NPC-FLEE-R001`.
- **FR-002**: Calculate flee path.. Rows: `GAME-NPC-FLEE-R002`.
- **FR-003**: Select flee destination.. Rows: `GAME-NPC-FLEE-R003`.
- **FR-004**: Stop flee on threat removed.. Rows: `GAME-NPC-FLEE-R004`.

## Success Criteria

- **SC-001**: Trigger NPC flee.. Rows: `GAME-NPC-FLEE-R001`.
- **SC-002**: Calculate flee path.. Rows: `GAME-NPC-FLEE-R002`.
- **SC-003**: Select flee destination.. Rows: `GAME-NPC-FLEE-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-NPC-FLEE capability. No existing spec owns this behavior.

## Scope and interfaces

Ecosystem binding: NPCs bind to one inhabitant per registered agent; the analogy row is `CITY-AGENTS-R001`.

Owned behavior: Flee system manages NPC fleeing behavior. The system handles flee trigger conditions, flee path calculation, and flee destination selection..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-NPC-FLEE-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-NPC-FLEE-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-NPC-FLEE-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-NPC-FLEE-R004 | Section 4 | T-1004 |  |
