# GAME-NPC-SLEEP — NPC sleep cycles, sleep locations, and rest behavior

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: NPC Sleep
Depends-on: [GAME-NPC-AI](npc-ai/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Assign a bedroom (Priority: P1)

The system the game assigns a bedroom to an npc..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### User Story 2 — Navigate to bed (Priority: P2)

The system the game moves an npc to their bedroom at bedtime..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- A request to assign a bedroom with a missing or invalid input is refused and leaves the game state unchanged (R001).
- A request to initiate sleep with a missing or invalid input is refused and leaves the game state unchanged (R002).
- A request to sleep animation with a missing or invalid input is refused and leaves the game state unchanged (R003).
- A request to wake npc with a missing or invalid input is refused and leaves the game state unchanged (R004).

## Requirements

- **FR-001**: Assign a bedroom.. Rows: `GAME-NPC-SLEEP-R001`.
- **FR-002**: Initiate sleep.. Rows: `GAME-NPC-SLEEP-R002`.
- **FR-003**: Sleep animation.. Rows: `GAME-NPC-SLEEP-R003`.
- **FR-004**: Wake NPC.. Rows: `GAME-NPC-SLEEP-R004`.
- **FR-005**: Interrupt sleep.. Rows: `GAME-NPC-SLEEP-R005`.
- **FR-006**: Navigate to bed.. Rows: `GAME-NPC-SLEEP-R006`.

## Success Criteria

- **SC-001**: Assign a bedroom.. Rows: `GAME-NPC-SLEEP-R001`.
- **SC-002**: Initiate sleep.. Rows: `GAME-NPC-SLEEP-R002`.
- **SC-003**: Sleep animation.. Rows: `GAME-NPC-SLEEP-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-NPC-SLEEP capability. No existing spec owns this behavior.

## Scope and interfaces

Ecosystem binding: NPCs bind to one inhabitant per registered agent; the analogy row is `CITY-AGENTS-R001`.

Owned behavior: NPC sleep system manages NPC rest cycles. The system handles sleep schedules, bedroom assignment, sleep animation, sleep interruption, and wake-up..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-NPC-SLEEP-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-NPC-SLEEP-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-NPC-SLEEP-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-NPC-SLEEP-R004 | Section 4 | T-1004 |  |
| FR-005 | GAME-NPC-SLEEP-R005 | Section 5 | T-1005 |  |
| FR-006 | GAME-NPC-SLEEP-R006 | Section 6 | T-1006 |  |
