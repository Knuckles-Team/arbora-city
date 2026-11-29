# GAME-WEAPONS-MELEE — Melee weapon types, melee combat, and melee hit detection

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Melee Weapons
Depends-on: [GAME-WEAPONS-DAMAGE](weapons-damage/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Define a melee weapon (Priority: P1)

The system the game defines a melee weapon with damage, range, and swing speed..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### User Story 2 — Perform melee combo (Priority: P2)

The system the game performs a melee combo attack with increased damage..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- When `!swing` is true, `swing.ts` takes the early exit `return 0` and goes no further (R003).
- When `!swing` is true, `swing.ts` takes the early exit `return 0` and goes no further (R004).
- When `!swing` is true, `swing.ts` takes the early exit `return 0` and goes no further (R005).
- When `!swing` is true, `swing.ts` takes the early exit `return 0` and goes no further (R006).

## Requirements

- **FR-001**: Define a melee weapon.. Rows: `GAME-WEAPONS-MELEE-R001`.
- **FR-002**: Switch to melee.. Rows: `GAME-WEAPONS-MELEE-R002`.
- **FR-003**: Swing a melee weapon.. Rows: `GAME-WEAPONS-MELEE-R003`.
- **FR-004**: Detect melee hit.. Rows: `GAME-WEAPONS-MELEE-R004`.
- **FR-005**: Apply melee damage.. Rows: `GAME-WEAPONS-MELEE-R005`.
- **FR-006**: Perform melee combo.. Rows: `GAME-WEAPONS-MELEE-R006`.
- **FR-007**: Power attack.. Rows: `GAME-WEAPONS-MELEE-R007`.
- **FR-008**: Melee stagger.. Rows: `GAME-WEAPONS-MELEE-R008`.

## Success Criteria

- **SC-001**: Define a melee weapon.. Rows: `GAME-WEAPONS-MELEE-R001`.
- **SC-002**: Switch to melee.. Rows: `GAME-WEAPONS-MELEE-R002`.
- **SC-003**: Swing a melee weapon.. Rows: `GAME-WEAPONS-MELEE-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-WEAPONS-MELEE capability. No existing spec owns this behavior.

## Scope and interfaces

Play. This spec is game play only and binds to no ecosystem row.

Owned behavior: Melee system manages all melee weapons. The system handles melee types, melee combat animations, melee hit detection, and melee combos..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-WEAPONS-MELEE-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-WEAPONS-MELEE-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-WEAPONS-MELEE-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-WEAPONS-MELEE-R004 | Section 4 | T-1004 |  |
| FR-005 | GAME-WEAPONS-MELEE-R005 | Section 5 | T-1005 |  |
| FR-006 | GAME-WEAPONS-MELEE-R006 | Section 6 | T-1006 |  |
| FR-007 | GAME-WEAPONS-MELEE-R007 | Section 7 | T-1007 |  |
| FR-008 | GAME-WEAPONS-MELEE-R008 | Section 8 | T-1008 |  |
