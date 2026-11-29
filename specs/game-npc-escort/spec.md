# GAME-NPC-ESCORT — Escort AI, escort pathfinding, and escort protection

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: NPC Escort
Depends-on: [GAME-NPC-AI](npc-ai/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Assign escort task (Priority: P1)

The system the game assigns an npc to escort the player..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- When `!state` is true, `protect.ts` takes the early exit `return []` and goes no further (R004).
- A request to assign escort task with a missing or invalid input is refused and leaves the game state unchanged (R001).
- A request to follow player with a missing or invalid input is refused and leaves the game state unchanged (R002).
- A request to pathfind escort path with a missing or invalid input is refused and leaves the game state unchanged (R003).

## Requirements

- **FR-001**: Assign escort task.. Rows: `GAME-NPC-ESCORT-R001`.
- **FR-002**: Follow player.. Rows: `GAME-NPC-ESCORT-R002`.
- **FR-003**: Pathfind escort path.. Rows: `GAME-NPC-ESCORT-R003`.
- **FR-004**: Protect player.. Rows: `GAME-NPC-ESCORT-R004`.
- **FR-005**: Cancel escort.. Rows: `GAME-NPC-ESCORT-R005`.

## Success Criteria

- **SC-001**: Assign escort task.. Rows: `GAME-NPC-ESCORT-R001`.
- **SC-002**: Follow player.. Rows: `GAME-NPC-ESCORT-R002`.
- **SC-003**: Pathfind escort path.. Rows: `GAME-NPC-ESCORT-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-NPC-ESCORT capability. No existing spec owns this behavior.

## Scope and interfaces

Ecosystem binding: NPCs bind to one inhabitant per registered agent; the analogy row is `CITY-AGENTS-R001`.

Owned behavior: Escort system manages NPC escort behavior. The system handles escort pathfinding, escort following, escort protection, and escort AI..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-NPC-ESCORT-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-NPC-ESCORT-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-NPC-ESCORT-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-NPC-ESCORT-R004 | Section 4 | T-1004 |  |
| FR-005 | GAME-NPC-ESCORT-R005 | Section 5 | T-1005 |  |
