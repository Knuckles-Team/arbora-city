# GAME-NPC-FACTION — Faction system, faction types, and faction interactions

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: NPC Factions
Depends-on: [GAME-NPC-AI](npc-ai/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Define a faction (Priority: P1)

The system the game defines a faction with members and goals..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- When `!faction` is true, `define.ts` takes the early exit `return false` and goes no further (R001).
- When `!faction` is true, `assign.ts` takes the early exit `throw new Error(`Faction '${factionId}' not found`)` and goes no further (R002).
- When `existing` is true, `relationship.ts` takes the early exit `return { ...existing }` and goes no further (R003).
- A request to define a faction with a missing or invalid input is refused and leaves the game state unchanged (R001).

## Requirements

- **FR-001**: Define a faction.. Rows: `GAME-NPC-FACTION-R001`.
- **FR-002**: Assign NPC to faction.. Rows: `GAME-NPC-FACTION-R002`.
- **FR-003**: Check faction relationship.. Rows: `GAME-NPC-FACTION-R003`.
- **FR-004**: Execute faction conflict.. Rows: `GAME-NPC-FACTION-R004`.
- **FR-005**: Join a faction.. Rows: `GAME-NPC-FACTION-R005`.

## Success Criteria

- **SC-001**: Define a faction.. Rows: `GAME-NPC-FACTION-R001`.
- **SC-002**: Assign NPC to faction.. Rows: `GAME-NPC-FACTION-R002`.
- **SC-003**: Check faction relationship.. Rows: `GAME-NPC-FACTION-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-NPC-FACTION capability. No existing spec owns this behavior.

## Scope and interfaces

Ecosystem binding: NPCs bind to one inhabitant per registered agent; the analogy row is `CITY-AGENTS-R001`.

Owned behavior: Faction system manages NPC factions. The system handles faction types, faction membership, faction interactions, and faction conflicts..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-NPC-FACTION-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-NPC-FACTION-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-NPC-FACTION-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-NPC-FACTION-R004 | Section 4 | T-1004 |  |
| FR-005 | GAME-NPC-FACTION-R005 | Section 5 | T-1005 |  |
