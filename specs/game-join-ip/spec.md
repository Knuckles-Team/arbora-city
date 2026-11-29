# GAME-JOIN-IP — Direct IP joining, port forwarding, NAT punch-through, and server list by IP

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: IP Join System
Depends-on: [GAME-NETWORKING](networking/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Enter an IP address (Priority: P1)

The system the game accepts an ip address and port from the player for direct connection..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### User Story 2 — Import server list (Priority: P2)

The system the game imports a list of server ips for browsing..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- When `address.length > 253` is true, `validate.ts` takes the early exit `return false` and goes no further (R002).
- A request to enter an ip address with a missing or invalid input is refused and leaves the game state unchanged (R001).
- A request to connect by ip with a missing or invalid input is refused and leaves the game state unchanged (R002).
- A request to validate ip format with a missing or invalid input is refused and leaves the game state unchanged (R003).

## Requirements

- **FR-001**: Enter an IP address.. Rows: `GAME-JOIN-IP-R001`.
- **FR-002**: Connect by IP.. Rows: `GAME-JOIN-IP-R002`.
- **FR-003**: Validate IP format.. Rows: `GAME-JOIN-IP-R003`.
- **FR-004**: Perform NAT punch-through.. Rows: `GAME-JOIN-IP-R004`.
- **FR-005**: Save recent IPs.. Rows: `GAME-JOIN-IP-R005`.
- **FR-006**: Import server list.. Rows: `GAME-JOIN-IP-R006`.
- **FR-007**: Connect to a saved IP.. Rows: `GAME-JOIN-IP-R007`.
- **FR-008**: Remove a saved IP.. Rows: `GAME-JOIN-IP-R008`.
- **FR-009**: IP connection timeout.. Rows: `GAME-JOIN-IP-R009`.
- **FR-010**: IP error handling.. Rows: `GAME-JOIN-IP-R010`.

## Success Criteria

- **SC-001**: Enter an IP address.. Rows: `GAME-JOIN-IP-R001`.
- **SC-002**: Connect by IP.. Rows: `GAME-JOIN-IP-R002`.
- **SC-003**: Validate IP format.. Rows: `GAME-JOIN-IP-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-JOIN-IP capability. No existing spec owns this behavior.

## Scope and interfaces

Play. This spec is game play only and binds to no ecosystem row.

Owned behavior: IP join system enables direct connection to game servers by IP address, like classic COD4 PC. Players enter an IP and port to connect. The system handles NAT punch-through, port forwarding, and server list by IP..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-JOIN-IP-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-JOIN-IP-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-JOIN-IP-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-JOIN-IP-R004 | Section 4 | T-1004 |  |
| FR-005 | GAME-JOIN-IP-R005 | Section 5 | T-1005 |  |
| FR-006 | GAME-JOIN-IP-R006 | Section 6 | T-1006 |  |
| FR-007 | GAME-JOIN-IP-R007 | Section 7 | T-1007 |  |
| FR-008 | GAME-JOIN-IP-R008 | Section 8 | T-1008 |  |
| FR-009 | GAME-JOIN-IP-R009 | Section 9 | T-1009 |  |
| FR-010 | GAME-JOIN-IP-R010 | Section 10 | T-1010 |  |
