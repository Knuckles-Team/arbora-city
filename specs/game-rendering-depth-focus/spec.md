# GAME-RENDERING-DOF — Depth of field blur, focal distance, and aperture setting

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Depth of Field
Depends-on: [GAME-RENDERING-FX](rendering-fx/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Set focal distance (Priority: P1)

The system the game sets the focal distance for dof..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- When `diff === 0` is true, `focal.ts` takes the early exit `return 0` and goes no further (R001).
- When `blurFactor === 0` is true, `blur.ts` takes the early exit `return [r, g, b]` and goes no further (R003).
- A request to set focal distance with a missing or invalid input is refused and leaves the game state unchanged (R001).
- A request to set aperture with a missing or invalid input is refused and leaves the game state unchanged (R002).

## Requirements

- **FR-001**: Set focal distance.. Rows: `GAME-RENDERING-DOF-R001`.
- **FR-002**: Set aperture.. Rows: `GAME-RENDERING-DOF-R002`.
- **FR-003**: Blur based on depth.. Rows: `GAME-RENDERING-DOF-R003`.

## Success Criteria

- **SC-001**: Set focal distance.. Rows: `GAME-RENDERING-DOF-R001`.
- **SC-002**: Set aperture.. Rows: `GAME-RENDERING-DOF-R002`.
- **SC-003**: Blur based on depth.. Rows: `GAME-RENDERING-DOF-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-RENDERING-DOF capability. No existing spec owns this behavior.

## Scope and interfaces

Play. This spec is game play only and binds to no ecosystem row.

Owned behavior: DOF system manages depth of field post-processing. The system handles blur based on depth, focal point control, and aperture settings..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-RENDERING-DOF-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-RENDERING-DOF-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-RENDERING-DOF-R003 | Section 3 | T-1003 |  |
