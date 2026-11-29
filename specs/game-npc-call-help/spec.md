# GAME-NPC-CALL-HELP — NPC call for help sound, help request targeting, and NPC reinforcement

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: NPC Call Help
Depends-on: [GAME-NPC-AI](npc-ai/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Play call for help (Priority: P1)

The system the game plays a distress sound..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- When `!ids` is true, `play.ts` takes the early exit `return []` and goes no further (R001).
- When `dist === 0` is true, `target.ts` takes the early exit `return { id: npcId, distance: 0 }` and goes no further (R002).
- When `!spawn` is true, `spawn.ts` takes the early exit `return false` and goes no further (R003).
- A request to play call for help with a missing or invalid input is refused and leaves the game state unchanged (R001).

## Requirements

- **FR-001**: Play call for help.. Rows: `GAME-NPC-CALL-HELP-R001`.
- **FR-002**: Target nearby NPCs.. Rows: `GAME-NPC-CALL-HELP-R002`.
- **FR-003**: Spawn reinforcements.. Rows: `GAME-NPC-CALL-HELP-R003`.

## Success Criteria

- **SC-001**: Play call for help.. Rows: `GAME-NPC-CALL-HELP-R001`.
- **SC-002**: Target nearby NPCs.. Rows: `GAME-NPC-CALL-HELP-R002`.
- **SC-003**: Spawn reinforcements.. Rows: `GAME-NPC-CALL-HELP-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-NPC-CALL-HELP capability. No existing spec owns this behavior.

## Scope and interfaces

Ecosystem binding: NPCs bind to one inhabitant per registered agent; the analogy row is `CITY-AGENTS-R001`.

Owned behavior: Call for help system manages NPC distress calls. The system handles distress sound playback, help request targeting nearby NPCs, and NPC reinforcement spawning..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-NPC-CALL-HELP-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-NPC-CALL-HELP-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-NPC-CALL-HELP-R003 | Section 3 | T-1003 |  |
