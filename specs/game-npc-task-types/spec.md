# GAME-NPC-TASK-TYPES — Task type definitions, task assignment, and task completion tracking

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: NPC Task Types
Depends-on: [GAME-NPC-TASKS](npc-tasks/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Define task type (Priority: P1)

The system the game defines an npc task type..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

## Requirements

- **FR-001**: Define task type.. Rows: `GAME-NPC-TASK-TYPES-R001`.
- **FR-002**: Assign task to NPC.. Rows: `GAME-NPC-TASK-TYPES-R002`.
- **FR-003**: Track task completion.. Rows: `GAME-NPC-TASK-TYPES-R003`.

## Success Criteria

- **SC-001**: Define task type.. Rows: `GAME-NPC-TASK-TYPES-R001.1`.
- **SC-002**: Assign task to NPC.. Rows: `GAME-NPC-TASK-TYPES-R002.1`.
- **SC-003**: Track task completion.. Rows: `GAME-NPC-TASK-TYPES-R003.1`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-NPC-TASK-TYPES capability. No existing spec owns this behavior.

## Scope and interfaces

Owned behavior: Task types system manages NPC task definitions. The system handles task type definitions (guard, patrol, follow, attack), task assignment to NPCs, and task completion tracking..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-NPC-TASK-TYPES-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-NPC-TASK-TYPES-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-NPC-TASK-TYPES-R003 | Section 3 | T-1003 |  |

A question that blocks a row carries the marker [NEEDS CLARIFICATION: <question>] in this file.
