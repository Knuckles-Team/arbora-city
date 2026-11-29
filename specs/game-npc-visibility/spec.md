# GAME-NPC-VISIBILITY — NPC draw distance, LOD visibility, and visibility occlusion

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: NPC Visibility
Depends-on: [GAME-NPC-VISIBILITY](npc-visibility/spec.md)
References: none.

## User Scenarios & Testing

### User Story 1 — Set NPC draw distance (Priority: P1)

The system the game sets the draw distance for an npc..

**Acceptance Scenarios**:

1. **Given** the system is initialized, **When** a valid request is made, **Then** the system responds with the expected result.
2. **Given** the system is in a valid state, **When** input is provided, **Then** the system processes the input correctly.
3. **Given** an unexpected condition occurs, **When** the system handles it, **Then** the system returns an error gracefully.

### Edge Cases

- When `distance <= defaultConfig.lodNear` is true, `distance.ts` takes the early exit `return 'high'` and goes no further (R001).
- When `!defaultConfig.enableLodSystem` is true, `lod.ts` takes the early exit `return` and goes no further (R002).
- When `lengthSq === 0` is true, `cull.ts` takes the early exit `return false` and goes no further (R003).
- A request to set npc draw distance with a missing or invalid input is refused and leaves the game state unchanged (R001).

## Requirements

- **FR-001**: Set NPC draw distance.. Rows: `GAME-NPC-VISIBILITY-R001`.
- **FR-002**: Toggle NPC LOD visibility.. Rows: `GAME-NPC-VISIBILITY-R002`.
- **FR-003**: Cull occluded NPCs.. Rows: `GAME-NPC-VISIBILITY-R003`.
- **FR-004**: Optimize visibility.. Rows: `GAME-NPC-VISIBILITY-R004`.

## Success Criteria

- **SC-001**: Set NPC draw distance.. Rows: `GAME-NPC-VISIBILITY-R001`.
- **SC-002**: Toggle NPC LOD visibility.. Rows: `GAME-NPC-VISIBILITY-R002`.
- **SC-003**: Cull occluded NPCs.. Rows: `GAME-NPC-VISIBILITY-R003`.

## Assumptions

No external service dependencies at MVP.
The system operates within the game runtime.

## Why a new spec

This spec owns GAME-NPC-VISIBILITY capability. No existing spec owns this behavior.

## Scope and interfaces

Ecosystem binding: NPCs bind to one inhabitant per registered agent; the analogy row is `CITY-AGENTS-R001`.

Owned behavior: Visibility system manages NPC render visibility. The system handles NPC draw distance, LOD-based visibility, occlusion culling, and visibility optimization..
Dependencies: See Depends-on declarations above.
Non-goals: Any capability not listed in the Requirements section.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-NPC-VISIBILITY-R001 | Section 1 | T-1001 |  |
| FR-002 | GAME-NPC-VISIBILITY-R002 | Section 2 | T-1002 |  |
| FR-003 | GAME-NPC-VISIBILITY-R003 | Section 3 | T-1003 |  |
| FR-004 | GAME-NPC-VISIBILITY-R004 | Section 4 | T-1004 |  |
