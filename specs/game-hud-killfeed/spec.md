# GAME-HUD-KILLFEED — Kill feed display, kill feed entries, and kill feed fade

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: HUD Killfeed
Depends-on: [GAME-HUD](hud/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Create kill feed entry (Priority: P1)

The system the game creates a new kill feed entry..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- When `age > maxAgeMs` is true, `remove.ts` takes the early exit `return false` and goes no further (R004).
- A request to create kill feed entry with a missing or invalid input is refused and leaves the game state unchanged (R001).
- A request to display kill feed with a missing or invalid input is refused and leaves the game state unchanged (R002).
- A request to fade kill feed entry with a missing or invalid input is refused and leaves the game state unchanged (R003).

## Requirements

- **FR-001**: Create kill feed entry.. Rows: `GAME-HUD-KILLFEED-R001`.
- **FR-002**: Display kill feed.. Rows: `GAME-HUD-KILLFEED-R002`.
- **FR-003**: Fade kill feed entry.. Rows: `GAME-HUD-KILLFEED-R003`.
- **FR-004**: Remove killed entry.. Rows: `GAME-HUD-KILLFEED-R004`.

## Success Criteria

- **SC-001**: Create kill feed entry.. Rows: `GAME-HUD-KILLFEED-R001`.
- **SC-002**: Display kill feed.. Rows: `GAME-HUD-KILLFEED-R002`.
- **SC-003**: Fade kill feed entry.. Rows: `GAME-HUD-KILLFEED-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-HUD-KILLFEED capability. No existing spec owns this behavior.

## Scope and interfaces

Play. This spec is game play only and binds to no ecosystem row.

Owned behavior: Killfeed system manages the kill feed display. The system handles kill feed entry creation, kill feed position, kill feed fading, and kill feed customization..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-HUD-KILLFEED-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-HUD-KILLFEED-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-HUD-KILLFEED-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-HUD-KILLFEED-R004 | Section 4 | T-1004 |  |
