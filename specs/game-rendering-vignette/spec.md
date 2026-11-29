# GAME-RENDERING-VIGNETTE — Vignette intensity, vignette color, and vignette style

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Vignette
Depends-on: [GAME-RENDERING-FX](rendering-fx/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Set vignette intensity (Priority: P1)

The system the game sets the vignette darkening intensity..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- When `!_color.tintEnabled` is true, `color.ts` takes the early exit `return [r, g, b]` and goes no further (R002).
- A request to set vignette intensity with a missing or invalid input is refused and leaves the game state unchanged (R001).
- A request to set vignette color with a missing or invalid input is refused and leaves the game state unchanged (R002).
- A request to set vignette style with a missing or invalid input is refused and leaves the game state unchanged (R003).

## Requirements

- **FR-001**: Set vignette intensity.. Rows: `GAME-RENDERING-VIGNETTE-R001`.
- **FR-002**: Set vignette color.. Rows: `GAME-RENDERING-VIGNETTE-R002`.
- **FR-003**: Set vignette style.. Rows: `GAME-RENDERING-VIGNETTE-R003`.

## Success Criteria

- **SC-001**: Set vignette intensity.. Rows: `GAME-RENDERING-VIGNETTE-R001`.
- **SC-002**: Set vignette color.. Rows: `GAME-RENDERING-VIGNETTE-R002`.
- **SC-003**: Set vignette style.. Rows: `GAME-RENDERING-VIGNETTE-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-RENDERING-VIGNETTE capability. No existing spec owns this behavior.

## Scope and interfaces

Play. This spec is game play only and binds to no ecosystem row.

Owned behavior: Vignette system manages the vignette post-processing effect. The system handles vignette intensity, vignette color, and vignette style (hard or soft edge)..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-RENDERING-VIGNETTE-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-RENDERING-VIGNETTE-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-RENDERING-VIGNETTE-R003 | Section 3 | T-1003 |  |
