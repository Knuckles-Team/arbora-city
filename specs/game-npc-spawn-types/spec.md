# GAME-NPC-SPAWN-TYPES — NPC spawn types, spawn point management, and spawn rate limiting

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: NPC Spawn Types
Depends-on: [GAME-NPC-SANNING](npc-spawning/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Define spawn point (Priority: P1)

The system the game defines an npc spawn point..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- When `!def` is true, `define.ts` takes the early exit `throw new Error(`Spawn definition '${defId}' not found`)` and goes no further (R001).
- When `!entry` is true, `rate.ts` takes the early exit `return false` and goes no further (R003).
- When `candidates.length === 0` is true, `select.ts` takes the early exit `return null` and goes no further (R004).
- A request to define spawn point with a missing or invalid input is refused and leaves the game state unchanged (R001).

## Requirements

- **FR-001**: Define spawn point.. Rows: `GAME-NPC-SPAWN-TYPES-R001`.
- **FR-002**: Assign spawn type.. Rows: `GAME-NPC-SPAWN-TYPES-R002`.
- **FR-003**: Limit spawn rate.. Rows: `GAME-NPC-SPAWN-TYPES-R003`.
- **FR-004**: Select spawn point.. Rows: `GAME-NPC-SPAWN-TYPES-R004`.

## Success Criteria

- **SC-001**: Define spawn point.. Rows: `GAME-NPC-SPAWN-TYPES-R001`.
- **SC-002**: Assign spawn type.. Rows: `GAME-NPC-SPAWN-TYPES-R002`.
- **SC-003**: Limit spawn rate.. Rows: `GAME-NPC-SPAWN-TYPES-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-NPC-SPAWN-TYPES capability. No existing spec owns this behavior.

## Scope and interfaces

Ecosystem binding: NPCs bind to one inhabitant per registered agent; the analogy row is `CITY-AGENTS-R001`.

Owned behavior: Spawn types system manages different NPC spawn behaviors. The system handles spawn point definitions, spawn type assignment, spawn rate limiting, and dynamic spawn point selection..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-NPC-SPAWN-TYPES-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-NPC-SPAWN-TYPES-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-NPC-SPAWN-TYPES-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-NPC-SPAWN-TYPES-R004 | Section 4 | T-1004 |  |
