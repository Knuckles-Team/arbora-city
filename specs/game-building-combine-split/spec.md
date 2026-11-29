# GAME-BUILDING-COMBINE-SPLIT — Piece combining into single piece and splitting into pieces

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Combine/Split
Depends-on: [GAME-BUILDING-PIECES-CORE]
References: none.

## User Scenarios & Testing

### User Story 1 — a player combines three floor pieces into one. (Priority: P1)

The system combine/split system merges or divides pieces..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** combine pieces., **Then** the system merges adjacent pieces into a single piece..
2. **Given** the system is initialized, **When** split piece., **Then** the system divides a piece into two separate pieces..
3. **Given** the system is initialized, **When** validate combine., **Then** the system validates that pieces can be combined..
4. **Given** the system is initialized, **When** validate split., **Then** the system validates that a piece can be split..
5. **Given** unexpected condition, **When** system handles it, **Then** error gracefully.

### Edge Cases

- A request to combine pieces with a missing or invalid input is refused and leaves the game state unchanged (R001).
- A request to split piece with a missing or invalid input is refused and leaves the game state unchanged (R002).
- A request to validate combine with a missing or invalid input is refused and leaves the game state unchanged (R003).
- A request to validate split with a missing or invalid input is refused and leaves the game state unchanged (R004).

## Requirements

- **FR-001**: Combine pieces.. Rows: `GAME-BUILDING-COMBINE-SPLIT-R001`.
- **FR-002**: Split piece.. Rows: `GAME-BUILDING-COMBINE-SPLIT-R002`.
- **FR-003**: Validate combine.. Rows: `GAME-BUILDING-COMBINE-SPLIT-R003`.
- **FR-004**: Validate split.. Rows: `GAME-BUILDING-COMBINE-SPLIT-R004`.

## Success Criteria

- **SC-001**: Combine pieces.. Rows: `GAME-BUILDING-COMBINE-SPLIT-R001`.
- **SC-002**: Split piece.. Rows: `GAME-BUILDING-COMBINE-SPLIT-R002`.
- **SC-003**: Validate combine.. Rows: `GAME-BUILDING-COMBINE-SPLIT-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-BUILDING-COMBINE-SPLIT capability. No existing spec owns this behavior.

## Scope and interfaces

Play. This spec is game play only and binds to no ecosystem row.

Owned behavior: Combine/split system merges or divides pieces..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-BUILDING-COMBINE-SPLIT-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-BUILDING-COMBINE-SPLIT-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-BUILDING-COMBINE-SPLIT-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-BUILDING-COMBINE-SPLIT-R004 | Section 4 | T-1004 |  |
