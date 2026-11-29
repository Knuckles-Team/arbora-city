# GAME-NPC-PATROL — Patrol routes, patrol points, and patrol behavior

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: NPC Patrol
Depends-on: [GAME-NPC-AI](npc-ai/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Define a patrol route (Priority: P1)

The system the game defines a patrol route with waypoints..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- When `!route` is true, `define.ts` takes the early exit `return false` and goes no further (R001).
- When `!route` is true, `navigate.ts` takes the early exit `return false` and goes no further (R002).
- When `!state` is true, `pause.ts` takes the early exit `return false` and goes no further (R003).
- When `!route` is true, `interrupt.ts` takes the early exit `return false` and goes no further (R005).

## Requirements

- **FR-001**: Define a patrol route.. Rows: `GAME-NPC-PATROL-R001`.
- **FR-002**: Navigate patrol points.. Rows: `GAME-NPC-PATROL-R002`.
- **FR-003**: Pause at patrol point.. Rows: `GAME-NPC-PATROL-R003`.
- **FR-004**: Loop patrol route.. Rows: `GAME-NPC-PATROL-R004`.
- **FR-005**: Interrupt patrol.. Rows: `GAME-NPC-PATROL-R005`.

## Success Criteria

- **SC-001**: Define a patrol route.. Rows: `GAME-NPC-PATROL-R001`.
- **SC-002**: Navigate patrol points.. Rows: `GAME-NPC-PATROL-R002`.
- **SC-003**: Pause at patrol point.. Rows: `GAME-NPC-PATROL-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-NPC-PATROL capability. No existing spec owns this behavior.

## Scope and interfaces

Ecosystem binding: NPCs bind to one inhabitant per registered agent; the analogy row is `CITY-AGENTS-R001`.

Owned behavior: Patrol system manages NPC patrol behavior. The system handles patrol route definition, patrol point navigation, patrol timing, and patrol state transitions..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-NPC-PATROL-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-NPC-PATROL-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-NPC-PATROL-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-NPC-PATROL-R004 | Section 4 | T-1004 |  |
| FR-005 | GAME-NPC-PATROL-R005 | Section 5 | T-1005 |  |
