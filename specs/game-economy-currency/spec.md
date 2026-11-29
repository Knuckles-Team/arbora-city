# GAME-ECONOMY-CURRENCY — Currency system, money, wallets, and financial transactions

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Economy Currency
Depends-on: GAME-PLAYER-INVENTORY(player-inventory/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Create a player wallet (Priority: P1)

The system the game creates a new wallet with an initial balance for a player..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### User Story 2 — Spend money (Priority: P2)

The system the game deducts money from a wallet for a purchase..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- When `amount <= 0` is true, `add.ts` takes the early exit `throw new Error('Amount must be positive')` and goes no further (R003).
- When `amount <= 0` is true, `remove.ts` takes the early exit `throw new Error('Amount must be positive')` and goes no further (R004).
- When `fromPlayerId === toPlayerId` is true, `transfer.ts` takes the early exit `throw new Error('Cannot transfer to self')` and goes no further (R005).
- A request to create a player wallet with a missing or invalid input is refused and leaves the game state unchanged (R001).

## Requirements

- **FR-001**: Create a player wallet.. Rows: `GAME-ECONOMY-CURRENCY-R001`.
- **FR-002**: Query wallet balance.. Rows: `GAME-ECONOMY-CURRENCY-R002`.
- **FR-003**: Add money to wallet.. Rows: `GAME-ECONOMY-CURRENCY-R003`.
- **FR-004**: Remove money from wallet.. Rows: `GAME-ECONOMY-CURRENCY-R004`.
- **FR-005**: Transfer money between players.. Rows: `GAME-ECONOMY-CURRENCY-R005`.
- **FR-006**: Spend money.. Rows: `GAME-ECONOMY-CURRENCY-R006`.
- **FR-007**: Earn money.. Rows: `GAME-ECONOMY-CURRENCY-R007`.
- **FR-008**: Transfer history.. Rows: `GAME-ECONOMY-CURRENCY-R008`.

## Success Criteria

- **SC-001**: Create a player wallet.. Rows: `GAME-ECONOMY-CURRENCY-R001`.
- **SC-002**: Query wallet balance.. Rows: `GAME-ECONOMY-CURRENCY-R002`.
- **SC-003**: Add money to wallet.. Rows: `GAME-ECONOMY-CURRENCY-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-ECONOMY-CURRENCY capability. No existing spec owns this behavior.

## Scope and interfaces

Play. This spec is game play only and binds to no ecosystem row.

Owned behavior: Currency system manages player money. The system handles currency types, wallet management, balance tracking, and financial transactions..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-ECONOMY-CURRENCY-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-ECONOMY-CURRENCY-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-ECONOMY-CURRENCY-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-ECONOMY-CURRENCY-R004 | Section 4 | T-1004 |  |
| FR-005 | GAME-ECONOMY-CURRENCY-R005 | Section 5 | T-1005 |  |
| FR-006 | GAME-ECONOMY-CURRENCY-R006 | Section 6 | T-1006 |  |
| FR-007 | GAME-ECONOMY-CURRENCY-R007 | Section 7 | T-1007 |  |
| FR-008 | GAME-ECONOMY-CURRENCY-R008 | Section 8 | T-1008 |  |
