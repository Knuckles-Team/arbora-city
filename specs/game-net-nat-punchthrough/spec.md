# GAME-NETWORKING-NAT-PUNCH — NAT type detection, NAT punchthrough protocol, and NAT holepunching

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Network NAT
Depends-on: [GAME-NETWORKING](networking/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Detect NAT type (Priority: P1)

The system the game detects the player's nat type..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- When `publicPortA === null` is true, `detect.ts` takes the early exit `return 'symmetric'` and goes no further (R001).
- When `at === undefined` is true, `hole.ts` takes the early exit `return false` and goes no further (R003).
- A request to detect nat type with a missing or invalid input is refused and leaves the game state unchanged (R001).
- A request to implement punchthrough with a missing or invalid input is refused and leaves the game state unchanged (R002).

## Requirements

- **FR-001**: Detect NAT type.. Rows: `GAME-NETWORKING-NAT-PUNCH-R001`.
- **FR-002**: Implement punchthrough.. Rows: `GAME-NETWORKING-NAT-PUNCH-R002`.
- **FR-003**: Open NAT hole.. Rows: `GAME-NETWORKING-NAT-PUNCH-R003`.

## Success Criteria

- **SC-001**: Detect NAT type.. Rows: `GAME-NETWORKING-NAT-PUNCH-R001`.
- **SC-002**: Implement punchthrough.. Rows: `GAME-NETWORKING-NAT-PUNCH-R002`.
- **SC-003**: Open NAT hole.. Rows: `GAME-NETWORKING-NAT-PUNCH-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-NETWORKING-NAT-PUNCH capability. No existing spec owns this behavior.

## Scope and interfaces

Play. This spec is game play only and binds to no ecosystem row.

Owned behavior: NAT punchthrough system manages NAT traversal. The system handles NAT type detection, NAT punchthrough protocol implementation, and NAT holepunching for direct connections..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-NETWORKING-NAT-PUNCH-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-NETWORKING-NAT-PUNCH-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-NETWORKING-NAT-PUNCH-R003 | Section 3 | T-1003 |  |
