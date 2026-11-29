# GAME-FPS — First-person camera, controls, and shooting

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: FPS Controller
Depends-on: [GAME-PLATFORM](../platform/spec.md) R003 (render target).
References: [GAME-SIMULATION](../city-simulation/spec.md), [GAME-MECHANICS](../game-mechanics/spec.md)

## User Scenarios & Testing

### User Story 1 - The player walks through the city (Priority: P1)

The player presses the forward key. The player model moves forward. The camera follows the movement.

**Acceptance Scenarios**:

1. **Given** the game has loaded, **When** the player holds the forward key, **Then** the camera moves forward at the configured speed.

### User Story 2 - The player looks around (Priority: P1)

The player moves the mouse. The camera rotates. The pitch is clamped to prevent flipping.

**Acceptance Scenarios**:

1. **Given** the game has loaded, **When** the player moves the mouse, **Then** the camera yaw and pitch rotate accordingly and the pitch stays between negative ninety and ninety degrees.

### Edge Cases

- A request to mouse capture with a missing or invalid input is refused and leaves the game state unchanged (R001).
- A request to mouse lock activation with a missing or invalid input is refused and leaves the game state unchanged (R001.1).
- A request to keyboard movement with a missing or invalid input is refused and leaves the game state unchanged (R002).
- A request to configurable speed with a missing or invalid input is refused and leaves the game state unchanged (R002.1).

## Requirements

- **FR-001**: The engine captures the mouse cursor for camera rotation using the Pointer Lock API. Rows: `GAME-FPS-R001`.
- **FR-002**: The engine moves the camera forward, backward, left, and right based on keyboard input. The movement is relative to the camera yaw. Rows: `GAME-FPS-R002`.
- **FR-003**: The engine rotates the camera pitch and yaw based on mouse movement. The pitch is clamped between negative ninety and ninety degrees. Rows: `GAME-FPS-R003`.
- **FR-004**: The engine supports a sprint toggle. The sprint speed is twice the walk speed. Rows: `GAME-FPS-R004`.
- **FR-005**: The engine fires a ray from the camera center on left mouse click. The ray intersects the city geometry. The engine reports the hit position and the hit tile. Rows: `GAME-FPS-R005`.
- **FR-006**: The engine handles jump input. The player character moves upward and then falls back to the ground plane. Rows: `GAME-FPS-R006`.

## Success Criteria

- **SC-001**: The mouse lock activates when the player clicks on the game canvas. Rows: `GAME-FPS-R001.1`.
- **SC-002**: Movement speed is configurable through the engine config file. Rows: `GAME-FPS-R002.1`.
- **SC-003**: The camera pitch never exceeds negative ninety or positive ninety degrees. Rows: `GAME-FPS-R003.1`.

## Assumptions

- The camera is at the player's eye position. The camera moves through space, not attached to a character model.
- The raycast uses a simple straight-line intersection with the tile map elevation.

## Why a new spec

No existing spec owns camera rotation, keyboard movement, mouse input, sprint, jump, or raycasting. The platform spec owns thread splitting only. The simulation spec owns tile data only. This spec owns the player's view of the world and the player's actions in it.

## Scope and interfaces

Play. This spec is game play only and binds to no ecosystem row.

Owned behavior: mouse lock, camera rotation, keyboard movement, sprint toggle, jump physics, and raycasting.
Dependencies: the renderer (GAME-PLATFORM-R003) provides the camera. The tile map (GAME-SIMULATION-R001) provides collision data. The game mechanics (GAME-MECHANICS) receive hit results.
Non-goals: weapon models, damage calculations, audio feedback. Those belong to GAME-MECHANICS and GAME-AUDIO.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-FPS-R001 | Section 3 | T-201 |  |
| FR-002 | GAME-FPS-R002 | Section 4 | T-202 |  |
| FR-003 | GAME-FPS-R003 | Section 5 | T-203 |  |
| FR-004 | GAME-FPS-R004 | Section 6 | T-204 |  |
| FR-005 | GAME-FPS-R005 | Section 7 | T-205 |  |
| FR-006 | GAME-FPS-R006 | Section 8 | T-206 |  |
