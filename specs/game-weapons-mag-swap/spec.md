# GAME-WEAPONS-MAG-SWAP — Magazine swap timing, swap interruptibility, and swap progress

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Weapon Mag Swap
Depends-on: [GAME-WEAPONS-MAGAZINE](weapons-magazine/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Start magazine swap (Priority: P1)

The system the game starts a magazine swap animation..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- When `!entry` is true, `start.ts` takes the early exit `return -1` and goes no further (R001).
- When `!entry` is true, `start.ts` takes the early exit `return -1` and goes no further (R002).
- When `!entry` is true, `start.ts` takes the early exit `return -1` and goes no further (R003).
- When `!entry` is true, `start.ts` takes the early exit `return -1` and goes no further (R004).

## Requirements

- **FR-001**: Start magazine swap.. Rows: `GAME-WEAPONS-MAG-SWAP-R001`.
- **FR-002**: Show swap progress.. Rows: `GAME-WEAPONS-MAG-SWAP-R002`.
- **FR-003**: Interrupt swap.. Rows: `GAME-WEAPONS-MAG-SWAP-R003`.
- **FR-004**: Complete magazine swap.. Rows: `GAME-WEAPONS-MAG-SWAP-R004`.

## Success Criteria

- **SC-001**: Start magazine swap.. Rows: `GAME-WEAPONS-MAG-SWAP-R001`.
- **SC-002**: Show swap progress.. Rows: `GAME-WEAPONS-MAG-SWAP-R002`.
- **SC-003**: Interrupt swap.. Rows: `GAME-WEAPONS-MAG-SWAP-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-WEAPONS-MAG-SWAP capability. No existing spec owns this behavior.

## Scope and interfaces

Play. This spec is game play only and binds to no ecosystem row.

Owned behavior: Magazine swap system manages reloading animation. The system handles magazine swap animation, swap interruptibility, swap progress display, and swap timing..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-WEAPONS-MAG-SWAP-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-WEAPONS-MAG-SWAP-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-WEAPONS-MAG-SWAP-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-WEAPONS-MAG-SWAP-R004 | Section 4 | T-1004 |  |
