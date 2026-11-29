# GAME-HUD-CHAT — Chat display, chat input, chat channels, and chat history

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: HUD Chat
Depends-on: [GAME-NETWORKING-VOICE](networking-voice/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Display a chat message (Priority: P1)

The system the game displays a chat message in the chat window..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### User Story 2 — Filter chat (Priority: P2)

The system the game filters chat messages based on content..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- When `channelFilter && message.channel !== channelFilter` is true, `display.ts` takes the early exit `return state` and goes no further (R001).
- When `options.channel && message.channel !== options.channel` is true, `filter.ts` takes the early exit `return true` and goes no further (R006).
- A request to display a chat message with a missing or invalid input is refused and leaves the game state unchanged (R001).
- A request to accept chat input with a missing or invalid input is refused and leaves the game state unchanged (R002).

## Requirements

- **FR-001**: Display a chat message.. Rows: `GAME-HUD-CHAT-R001`.
- **FR-002**: Accept chat input.. Rows: `GAME-HUD-CHAT-R002`.
- **FR-003**: Send a chat message.. Rows: `GAME-HUD-CHAT-R003`.
- **FR-004**: Switch chat channel.. Rows: `GAME-HUD-CHAT-R004`.
- **FR-005**: Store chat history.. Rows: `GAME-HUD-CHAT-R005`.
- **FR-006**: Filter chat.. Rows: `GAME-HUD-CHAT-R006`.
- **FR-007**: Show sender name.. Rows: `GAME-HUD-CHAT-R007`.
- **FR-008**: Auto-scroll chat.. Rows: `GAME-HUD-CHAT-R008`.

## Success Criteria

- **SC-001**: Display a chat message.. Rows: `GAME-HUD-CHAT-R001`.
- **SC-002**: Accept chat input.. Rows: `GAME-HUD-CHAT-R002`.
- **SC-003**: Send a chat message.. Rows: `GAME-HUD-CHAT-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-HUD-CHAT capability. No existing spec owns this behavior.

## Scope and interfaces

Play. This spec is game play only and binds to no ecosystem row.

Owned behavior: Chat system manages in-game chat. The system handles chat display, chat input, chat channels (global, team, proximity), and chat history..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-HUD-CHAT-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-HUD-CHAT-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-HUD-CHAT-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-HUD-CHAT-R004 | Section 4 | T-1004 |  |
| FR-005 | GAME-HUD-CHAT-R005 | Section 5 | T-1005 |  |
| FR-006 | GAME-HUD-CHAT-R006 | Section 6 | T-1006 |  |
| FR-007 | GAME-HUD-CHAT-R007 | Section 7 | T-1007 |  |
| FR-008 | GAME-HUD-CHAT-R008 | Section 8 | T-1008 |  |
