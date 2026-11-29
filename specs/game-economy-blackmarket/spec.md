# GAME-ECONOMY-BLACKMARKET — Black market shops, restricted items, and black market transactions

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Black Market
Depends-on: [GAME-ECONOMY-SHOPS](economy-shops/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Define a black market shop (Priority: P1)

The system the game defines a black market shop with restricted items..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### User Story 2 — Hide shop location (Priority: P2)

The system the game hides black market shop locations on the minimap..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- When `!shop` is true, `hide.ts` takes the early exit `return false` and goes no further (R006).
- A request to define a black market shop with a missing or invalid input is refused and leaves the game state unchanged (R001).
- A request to sell illegal items with a missing or invalid input is refused and leaves the game state unchanged (R002).
- A request to buy restricted items with a missing or invalid input is refused and leaves the game state unchanged (R003).

## Requirements

- **FR-001**: Define a black market shop.. Rows: `GAME-ECONOMY-BLACKMARKET-R001`.
- **FR-002**: Sell illegal items.. Rows: `GAME-ECONOMY-BLACKMARKET-R002`.
- **FR-003**: Buy restricted items.. Rows: `GAME-ECONOMY-BLACKMARKET-R003`.
- **FR-004**: Mark up prices.. Rows: `GAME-ECONOMY-BLACKMARKET-R004`.
- **FR-005**: Increase wanted level.. Rows: `GAME-ECONOMY-BLACKMARKET-R005`.
- **FR-006**: Hide shop location.. Rows: `GAME-ECONOMY-BLACKMARKET-R006`.

## Success Criteria

- **SC-001**: Define a black market shop.. Rows: `GAME-ECONOMY-BLACKMARKET-R001`.
- **SC-002**: Sell illegal items.. Rows: `GAME-ECONOMY-BLACKMARKET-R002`.
- **SC-003**: Buy restricted items.. Rows: `GAME-ECONOMY-BLACKMARKET-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-ECONOMY-BLACKMARKET capability. No existing spec owns this behavior.

## Scope and interfaces

Play. This spec is game play only and binds to no ecosystem row.

Owned behavior: Black market system manages illegal trade. The system handles black market shop placement, restricted item selling, price markup, and law enforcement reaction..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-ECONOMY-BLACKMARKET-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-ECONOMY-BLACKMARKET-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-ECONOMY-BLACKMARKET-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-ECONOMY-BLACKMARKET-R004 | Section 4 | T-1004 |  |
| FR-005 | GAME-ECONOMY-BLACKMARKET-R005 | Section 5 | T-1005 |  |
| FR-006 | GAME-ECONOMY-BLACKMARKET-R006 | Section 6 | T-1006 |  |
