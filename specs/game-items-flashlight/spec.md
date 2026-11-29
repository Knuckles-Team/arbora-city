# GAME-ITEMS-FLASHLIGHT — Flashlight toggle, flashlight beam, and flashlight battery

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Flashlight Items
Depends-on: [GAME-ITEMS-MAPS](items-maps/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Toggle flashlight (Priority: P1)

The system the game toggles the flashlight on and off..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- When `state.drainRate <= 0` is true, `drain.ts` takes the early exit `return Infinity` and goes no further (R003).
- When `!keepState` is true, `recharge.ts` takes the early exit `return { ...base, isOn: false }` and goes no further (R004).
- A request to toggle flashlight with a missing or invalid input is refused and leaves the game state unchanged (R001).
- A request to add flashlight light with a missing or invalid input is refused and leaves the game state unchanged (R002).

## Requirements

- **FR-001**: Toggle flashlight.. Rows: `GAME-ITEMS-FLASHLIGHT-R001`.
- **FR-002**: Add flashlight light.. Rows: `GAME-ITEMS-FLASHLIGHT-R002`.
- **FR-003**: Drain flashlight battery.. Rows: `GAME-ITEMS-FLASHLIGHT-R003`.
- **FR-004**: Recharge flashlight.. Rows: `GAME-ITEMS-FLASHLIGHT-R004`.

## Success Criteria

- **SC-001**: Toggle flashlight.. Rows: `GAME-ITEMS-FLASHLIGHT-R001`.
- **SC-002**: Add flashlight light.. Rows: `GAME-ITEMS-FLASHLIGHT-R002`.
- **SC-003**: Drain flashlight battery.. Rows: `GAME-ITEMS-FLASHLIGHT-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-ITEMS-FLASHLIGHT capability. No existing spec owns this behavior.

## Scope and interfaces

Play. This spec is game play only and binds to no ecosystem row.

Owned behavior: Flashlight system manages the flashlight item. The system handles flashlight toggle, flashlight beam rendering, and flashlight battery drain..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-ITEMS-FLASHLIGHT-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-ITEMS-FLASHLIGHT-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-ITEMS-FLASHLIGHT-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-ITEMS-FLASHLIGHT-R004 | Section 4 | T-1004 |  |
