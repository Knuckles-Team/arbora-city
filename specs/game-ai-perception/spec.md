# GAME-AI-PERCEPTION — AI vision, AI hearing, and AI perception range

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: AI Perception
Depends-on: [GAME-AI-PLAY-CORE](ai-play-core/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Detect player visually (Priority: P1)

The system the game detects the player visually by an npc..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- When `dist > maxRange` is true, `visual.ts` takes the early exit `return false` and goes no further (R001).
- When `audible.length === 0` is true, `auditory.ts` takes the early exit `return null` and goes no further (R002).
- When `distance === 0` is true, `los.ts` takes the early exit `return { hasLineOfSight: true }` and goes no further (R004).
- A request to detect player visually with a missing or invalid input is refused and leaves the game state unchanged (R001).

## Requirements

- **FR-001**: Detect player visually.. Rows: `GAME-AI-PERCEPTION-R001`.
- **FR-002**: Detect player auditorily.. Rows: `GAME-AI-PERCEPTION-R002`.
- **FR-003**: Set perception range.. Rows: `GAME-AI-PERCEPTION-R003`.
- **FR-004**: Line of sight check.. Rows: `GAME-AI-PERCEPTION-R004`.
- **FR-005**: Fog of war for AI.. Rows: `GAME-AI-PERCEPTION-R005`.

## Success Criteria

- **SC-001**: Detect player visually.. Rows: `GAME-AI-PERCEPTION-R001`.
- **SC-002**: Detect player auditorily.. Rows: `GAME-AI-PERCEPTION-R002`.
- **SC-003**: Set perception range.. Rows: `GAME-AI-PERCEPTION-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-AI-PERCEPTION capability. No existing spec owns this behavior.

## Scope and interfaces

Play. This spec is game play only and binds to no ecosystem row.

Owned behavior: AI perception system manages NPC perception. The system handles AI vision, AI hearing, perception range, and perception accuracy..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-AI-PERCEPTION-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-AI-PERCEPTION-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-AI-PERCEPTION-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-AI-PERCEPTION-R004 | Section 4 | T-1004 |  |
| FR-005 | GAME-AI-PERCEPTION-R005 | Section 5 | T-1005 |  |
