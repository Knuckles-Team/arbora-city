# GAME-JOIN-LOBBY — Lobby-based joining, lobby creation, lobby sharing, and lobby discovery

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Lobby Join System
Depends-on: [GAME-NETWORKING](networking/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Create a game lobby (Priority: P1)

The system the game creates a lobby with a unique lobby code and connects the host..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### User Story 2 — Browse available lobbies (Priority: P2)

The system the game browses publicly available lobbies..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- When `!lobby` is true, `create.ts` takes the early exit `return ''` and goes no further (R001).
- When `!lobby` is true, `share.ts` takes the early exit `return undefined` and goes no further (R002).
- When `!lobby` is true, `share.ts` takes the early exit `return undefined` and goes no further (R003).
- When `queryIndex === -1` is true, `join.ts` takes the early exit `return undefined` and goes no further (R004).

## Requirements

- **FR-001**: Create a game lobby.. Rows: `GAME-JOIN-LOBBY-R001`.
- **FR-002**: Share a lobby code.. Rows: `GAME-JOIN-LOBBY-R002`.
- **FR-003**: Share a lobby link.. Rows: `GAME-JOIN-LOBBY-R003`.
- **FR-004**: Join by lobby code.. Rows: `GAME-JOIN-LOBBY-R004`.
- **FR-005**: Join by lobby link.. Rows: `GAME-JOIN-LOBBY-R005`.
- **FR-006**: Browse available lobbies.. Rows: `GAME-JOIN-LOBBY-R006`.
- **FR-007**: Update lobby settings.. Rows: `GAME-JOIN-LOBBY-R007`.
- **FR-008**: Set a lobby password.. Rows: `GAME-JOIN-LOBBY-R008`.
- **FR-009**: Leave a lobby.. Rows: `GAME-JOIN-LOBBY-R009`.
- **FR-010**: Destroy a lobby.. Rows: `GAME-JOIN-LOBBY-R010`.

## Success Criteria

- **SC-001**: Create a game lobby.. Rows: `GAME-JOIN-LOBBY-R001`.
- **SC-002**: Share a lobby code.. Rows: `GAME-JOIN-LOBBY-R002`.
- **SC-003**: Share a lobby link.. Rows: `GAME-JOIN-LOBBY-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-JOIN-LOBBY capability. No existing spec owns this behavior.

## Scope and interfaces

Play. This spec is game play only and binds to no ecosystem row.

Owned behavior: Lobby join system enables connection via lobby-based sessions. Players create a lobby, share a lobby code or link, and friends join. The system handles lobby creation, sharing, discovery, and lobby state management..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-JOIN-LOBBY-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-JOIN-LOBBY-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-JOIN-LOBBY-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-JOIN-LOBBY-R004 | Section 4 | T-1004 |  |
| FR-005 | GAME-JOIN-LOBBY-R005 | Section 5 | T-1005 |  |
| FR-006 | GAME-JOIN-LOBBY-R006 | Section 6 | T-1006 |  |
| FR-007 | GAME-JOIN-LOBBY-R007 | Section 7 | T-1007 |  |
| FR-008 | GAME-JOIN-LOBBY-R008 | Section 8 | T-1008 |  |
| FR-009 | GAME-JOIN-LOBBY-R009 | Section 9 | T-1009 |  |
| FR-010 | GAME-JOIN-LOBBY-R010 | Section 10 | T-1010 |  |
