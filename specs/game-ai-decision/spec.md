# GAME-AI-DECISION — AI decision making, decision tree, and decision evaluation

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: AI Decision
Depends-on: [GAME-AI-PLAY-CORE](ai-play-core/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Evaluate a decision (Priority: P1)

The system the game evaluates a decision for an npc..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- When `now - agent.lastDecisionTime < agent.decisionCooldown` is true, `agent.ts` takes the early exit `return agent.lastDecision ?? null` and goes no further (R003).
- A request to evaluate a decision with a missing or invalid input is refused and leaves the game state unchanged (R001).
- A request to choose best action with a missing or invalid input is refused and leaves the game state unchanged (R002).
- A request to prioritize decisions with a missing or invalid input is refused and leaves the game state unchanged (R003).

## Requirements

- **FR-001**: Evaluate a decision.. Rows: `GAME-AI-DECISION-R001`.
- **FR-002**: Choose best action.. Rows: `GAME-AI-DECISION-R002`.
- **FR-003**: Prioritize decisions.. Rows: `GAME-AI-DECISION-R003`.
- **FR-004**: Add randomness.. Rows: `GAME-AI-DECISION-R004`.
- **FR-005**: Override decision.. Rows: `GAME-AI-DECISION-R005`.

## Success Criteria

- **SC-001**: Evaluate a decision.. Rows: `GAME-AI-DECISION-R001`.
- **SC-002**: Choose best action.. Rows: `GAME-AI-DECISION-R002`.
- **SC-003**: Prioritize decisions.. Rows: `GAME-AI-DECISION-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-AI-DECISION capability. No existing spec owns this behavior.

## Scope and interfaces

Play. This spec is game play only and binds to no ecosystem row.

Owned behavior: AI decision system manages NPC decision making. The system handles decision trees, decision evaluation, priority-based decisions, and decision randomness..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-AI-DECISION-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-AI-DECISION-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-AI-DECISION-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-AI-DECISION-R004 | Section 4 | T-1004 |  |
| FR-005 | GAME-AI-DECISION-R005 | Section 5 | T-1005 |  |
