# GAME-NPC-TASKS — NPC task assignment, task execution, and task priorities

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: NPC Tasks
Depends-on: [GAME-NPC-AI](npc-ai/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Assign a task (Priority: P1)

The system the game assigns a task to an npc..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### User Story 2 — Interrupt a task (Priority: P2)

The system the game interrupts an npc's current task..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- When `!all` is true, `assign.ts` takes the early exit `return undefined` and goes no further (R001).
- A request to assign a task with a missing or invalid input is refused and leaves the game state unchanged (R001).
- A request to execute a task with a missing or invalid input is refused and leaves the game state unchanged (R002).
- A request to complete a task with a missing or invalid input is refused and leaves the game state unchanged (R003).

## Requirements

- **FR-001**: Assign a task.. Rows: `GAME-NPC-TASKS-R001`.
- **FR-002**: Execute a task.. Rows: `GAME-NPC-TASKS-R002`.
- **FR-003**: Complete a task.. Rows: `GAME-NPC-TASKS-R003`.
- **FR-004**: Fail a task.. Rows: `GAME-NPC-TASKS-R004`.
- **FR-005**: Prioritize tasks.. Rows: `GAME-NPC-TASKS-R005`.
- **FR-006**: Interrupt a task.. Rows: `GAME-NPC-TASKS-R006`.

## Success Criteria

- **SC-001**: Assign a task.. Rows: `GAME-NPC-TASKS-R001`.
- **SC-002**: Execute a task.. Rows: `GAME-NPC-TASKS-R002`.
- **SC-003**: Complete a task.. Rows: `GAME-NPC-TASKS-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-NPC-TASKS capability. No existing spec owns this behavior.

## Scope and interfaces

Ecosystem binding: NPCs bind to one inhabitant per registered agent; the analogy row is `CITY-AGENTS-R001`.

Owned behavior: NPC task system manages NPC tasks. The system handles task assignment, task execution, task priorities, task completion, and task failure..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-NPC-TASKS-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-NPC-TASKS-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-NPC-TASKS-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-NPC-TASKS-R004 | Section 4 | T-1004 |  |
| FR-005 | GAME-NPC-TASKS-R005 | Section 5 | T-1005 |  |
| FR-006 | GAME-NPC-TASKS-R006 | Section 6 | T-1006 |  |
