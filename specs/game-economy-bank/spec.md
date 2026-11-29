# GAME-ECONOMY-BANK — Bank account system, deposits, withdrawals, and balance display

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Economy Bank
Depends-on: [GAME-ECONOMY-SHOPS](economy-shops/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Create bank account (Priority: P1)

The system the game creates a bank account for a player..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- When `amount >= 0` is true, `balance.ts` takes the early exit `return `+$${amount.toLocaleString()}`` and goes no further (R004).
- A request to create bank account with a missing or invalid input is refused and leaves the game state unchanged (R001).
- A request to deposit to bank with a missing or invalid input is refused and leaves the game state unchanged (R002).
- A request to withdraw from bank with a missing or invalid input is refused and leaves the game state unchanged (R003).

## Requirements

- **FR-001**: Create bank account.. Rows: `GAME-ECONOMY-BANK-R001`.
- **FR-002**: Deposit to bank.. Rows: `GAME-ECONOMY-BANK-R002`.
- **FR-003**: Withdraw from bank.. Rows: `GAME-ECONOMY-BANK-R003`.
- **FR-004**: Display balance.. Rows: `GAME-ECONOMY-BANK-R004`.

## Success Criteria

- **SC-001**: Create bank account.. Rows: `GAME-ECONOMY-BANK-R001`.
- **SC-002**: Deposit to bank.. Rows: `GAME-ECONOMY-BANK-R002`.
- **SC-003**: Withdraw from bank.. Rows: `GAME-ECONOMY-BANK-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-ECONOMY-BANK capability. No existing spec owns this behavior.

## Scope and interfaces

Play. This spec is game play only and binds to no ecosystem row.

Owned behavior: Bank system manages player bank accounts. The system handles bank account creation, deposits, withdrawals, and balance display..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-ECONOMY-BANK-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-ECONOMY-BANK-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-ECONOMY-BANK-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-ECONOMY-BANK-R004 | Section 4 | T-1004 |  |
