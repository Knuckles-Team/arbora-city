# GAME-NETWORKING-NAT — NAT traversal, port forwarding, and peer-to-peer connection

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: NAT Traversal
Depends-on: [GAME-NETWORKING](networking/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Discover public IP address (Priority: P1)

The system the game discovers the player's public ip address via stun..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### User Story 2 — Fallback to TURN (Priority: P2)

The system the game falls back to a turn relay server when p2p fails..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- When `found` is true, `gather.ts` takes the early exit `return found` and goes no further (R002).
- A request to discover public ip address with a missing or invalid input is refused and leaves the game state unchanged (R001).
- A request to gather local network interfaces with a missing or invalid input is refused and leaves the game state unchanged (R002).
- A request to create an ice offer with a missing or invalid input is refused and leaves the game state unchanged (R003).

## Requirements

- **FR-001**: Discover public IP address.. Rows: `GAME-NETWORKING-NAT-R001`.
- **FR-002**: Gather local network interfaces.. Rows: `GAME-NETWORKING-NAT-R002`.
- **FR-003**: Create an ICE offer.. Rows: `GAME-NETWORKING-NAT-R003`.
- **FR-004**: Accept an ICE answer.. Rows: `GAME-NETWORKING-NAT-R004`.
- **FR-005**: Establish a P2P connection.. Rows: `GAME-NETWORKING-NAT-R005`.
- **FR-006**: Fallback to TURN.. Rows: `GAME-NETWORKING-NAT-R006`.
- **FR-007**: Monitor connection quality.. Rows: `GAME-NETWORKING-NAT-R007`.
- **FR-008**: Handle connection drop.. Rows: `GAME-NETWORKING-NAT-R008`.

## Success Criteria

- **SC-001**: Discover public IP address.. Rows: `GAME-NETWORKING-NAT-R001`.
- **SC-002**: Gather local network interfaces.. Rows: `GAME-NETWORKING-NAT-R002`.
- **SC-003**: Create an ICE offer.. Rows: `GAME-NETWORKING-NAT-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-NETWORKING-NAT capability. No existing spec owns this behavior.

## Scope and interfaces

Play. This spec is game play only and binds to no ecosystem row.

Owned behavior: NAT traversal enables direct peer-to-peer connections between players behind NAT. The system supports STUN, TURN, and ICE protocols for connectivity..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-NETWORKING-NAT-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-NETWORKING-NAT-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-NETWORKING-NAT-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-NETWORKING-NAT-R004 | Section 4 | T-1004 |  |
| FR-005 | GAME-NETWORKING-NAT-R005 | Section 5 | T-1005 |  |
| FR-006 | GAME-NETWORKING-NAT-R006 | Section 6 | T-1006 |  |
| FR-007 | GAME-NETWORKING-NAT-R007 | Section 7 | T-1007 |  |
| FR-008 | GAME-NETWORKING-NAT-R008 | Section 8 | T-1008 |  |
