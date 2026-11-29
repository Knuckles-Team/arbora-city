# GAME-ECONOMY-LOANS — Loan system, loan amounts, interest rates, and repayment

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Economy Loans
Depends-on: [GAME-ECONOMY-SHOPS](economy-shops/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Apply for loan (Priority: P1)

The system the game allows a player to apply for a loan..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- When `!app` is true, `approve.ts` takes the early exit `return undefined` and goes no further (R002).
- A request to apply for loan with a missing or invalid input is refused and leaves the game state unchanged (R001).
- A request to approve loan with a missing or invalid input is refused and leaves the game state unchanged (R002).
- A request to calculate interest with a missing or invalid input is refused and leaves the game state unchanged (R003).

## Requirements

- **FR-001**: Apply for loan.. Rows: `GAME-ECONOMY-LOANS-R001`.
- **FR-002**: Approve loan.. Rows: `GAME-ECONOMY-LOANS-R002`.
- **FR-003**: Calculate interest.. Rows: `GAME-ECONOMY-LOANS-R003`.
- **FR-004**: Repay loan.. Rows: `GAME-ECONOMY-LOANS-R004`.

## Success Criteria

- **SC-001**: Apply for loan.. Rows: `GAME-ECONOMY-LOANS-R001`.
- **SC-002**: Approve loan.. Rows: `GAME-ECONOMY-LOANS-R002`.
- **SC-003**: Calculate interest.. Rows: `GAME-ECONOMY-LOANS-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-ECONOMY-LOANS capability. No existing spec owns this behavior.

## Scope and interfaces

Play. This spec is game play only and binds to no ecosystem row.

Owned behavior: Loan system manages player loans. The system handles loan application, loan approval, interest rate calculation, and loan repayment tracking..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-ECONOMY-LOANS-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-ECONOMY-LOANS-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-ECONOMY-LOANS-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-ECONOMY-LOANS-R004 | Section 4 | T-1004 |  |
