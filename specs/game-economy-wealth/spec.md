# GAME-ECONOMY-WEALTH — Wealth tracking, net worth calculation, and wealth display

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Economy Wealth
Depends-on: [GAME-ECONOMY-CURRENCY](economy-currency/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Calculate net worth (Priority: P1)

The system the game calculates the player's total net worth..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- When `netWorth >= 1000000` is true, `calc.ts` takes the early exit `return '👑 Millionaire'` and goes no further (R001).
- A request to calculate net worth with a missing or invalid input is refused and leaves the game state unchanged (R001).
- A request to track assets with a missing or invalid input is refused and leaves the game state unchanged (R002).
- A request to track liabilities with a missing or invalid input is refused and leaves the game state unchanged (R003).

## Requirements

- **FR-001**: Calculate net worth.. Rows: `GAME-ECONOMY-WEALTH-R001`.
- **FR-002**: Track assets.. Rows: `GAME-ECONOMY-WEALTH-R002`.
- **FR-003**: Track liabilities.. Rows: `GAME-ECONOMY-WEALTH-R003`.
- **FR-004**: Display net worth.. Rows: `GAME-ECONOMY-WEALTH-R004`.

## Success Criteria

- **SC-001**: Calculate net worth.. Rows: `GAME-ECONOMY-WEALTH-R001`.
- **SC-002**: Track assets.. Rows: `GAME-ECONOMY-WEALTH-R002`.
- **SC-003**: Track liabilities.. Rows: `GAME-ECONOMY-WEALTH-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-ECONOMY-WEALTH capability. No existing spec owns this behavior.

## Scope and interfaces

Play. This spec is game play only and binds to no ecosystem row.

Owned behavior: Wealth system tracks player net worth. The system handles asset valuation, liability tracking, net worth calculation, and wealth display..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-ECONOMY-WEALTH-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-ECONOMY-WEALTH-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-ECONOMY-WEALTH-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-ECONOMY-WEALTH-R004 | Section 4 | T-1004 |  |
