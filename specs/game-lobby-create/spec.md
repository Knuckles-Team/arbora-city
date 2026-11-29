# GAME-LOBBY-CREATE — Lobby creation, lobby settings, and lobby parameters

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Lobby Create
Depends-on: [GAME-JOIN-LOBBY](join-lobby/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Create a lobby (Priority: P1)

The system the game creates a new lobby..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### User Story 2 — Generate lobby link (Priority: P2)

The system the game generates a shareable lobby join link..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- When `!lobby` is true, `create.ts` takes the early exit `return ''` and goes no further (R001).
- When `!lobby` is true, `create.ts` takes the early exit `return ''` and goes no further (R002).
- When `!lobby` is true, `name.ts` takes the early exit `return undefined` and goes no further (R002).
- When `!lobby` is true, `create.ts` takes the early exit `return ''` and goes no further (R003).

## Requirements

- **FR-001**: Create a lobby.. Rows: `GAME-LOBBY-CREATE-R001`.
- **FR-002**: Set lobby name.. Rows: `GAME-LOBBY-CREATE-R002`.
- **FR-003**: Set player limit.. Rows: `GAME-LOBBY-CREATE-R003`.
- **FR-004**: Set game mode.. Rows: `GAME-LOBBY-CREATE-R004`.
- **FR-005**: Generate lobby code.. Rows: `GAME-LOBBY-CREATE-R005`.
- **FR-006**: Generate lobby link.. Rows: `GAME-LOBBY-CREATE-R006`.

## Success Criteria

- **SC-001**: Create a lobby.. Rows: `GAME-LOBBY-CREATE-R001`.
- **SC-002**: Set lobby name.. Rows: `GAME-LOBBY-CREATE-R002`.
- **SC-003**: Set player limit.. Rows: `GAME-LOBBY-CREATE-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-LOBBY-CREATE capability. No existing spec owns this behavior.

## Scope and interfaces

Play. This spec is game play only and binds to no ecosystem row.

Owned behavior: Lobby creation system manages lobby setup. The system handles lobby creation, lobby settings, lobby player limits, and lobby game mode selection..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-LOBBY-CREATE-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-LOBBY-CREATE-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-LOBBY-CREATE-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-LOBBY-CREATE-R004 | Section 4 | T-1004 |  |
| FR-005 | GAME-LOBBY-CREATE-R005 | Section 5 | T-1005 |  |
| FR-006 | GAME-LOBBY-CREATE-R006 | Section 6 | T-1006 |  |
