# GAME-UI — HUD, menus, settings, and wanted stars

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: User Interface
Depends-on: [GAME-PLATFORM](../platform/spec.md) R003 (render target).
References: [GAME-MECHANICS](../game-mechanics/spec.md)

## User Scenarios & Testing

### User Story 1 - The player sees the main menu (Priority: P1)

The player opens the game. The player sees a main menu with a start button and a settings panel.

**Acceptance Scenarios**:

1. **Given** the game has loaded, **When** the menu renders, **Then** the menu displays a start button and a settings button.

### User Story 2 - The player sees the wanted stars (Priority: P1)

The player earns a wanted level. The UI displays the corresponding number of stars at the top of the screen.

**Acceptance Scenarios**:

1. **Given** the player has a wanted level of three, **When** the game renders, **Then** the HUD displays three stars at the top right corner.

### Edge Cases

- A request to main menu with a missing or invalid input is refused and leaves the game state unchanged (R001).
- A request to menu render time with a missing or invalid input is refused and leaves the game state unchanged (R001.1).
- A request to wanted stars with a missing or invalid input is refused and leaves the game state unchanged (R002).
- A request to star update timing with a missing or invalid input is refused and leaves the game state unchanged (R002.1).

## Requirements

- **FR-001**: The engine renders a main menu overlay with a start button and a settings button. The menu covers the full screen. Rows: `GAME-UI-R001`.
- **FR-002**: The engine renders a HUD overlay with the wanted stars at the top right corner. The number of stars equals the wanted level. Rows: `GAME-UI-R002`.
- **FR-003**: The engine renders a minimap at the top left corner. The minimap shows a top-down view of the tile map within a ten-tile radius of the player. Rows: `GAME-UI-R003`.
- **FR-004**: The engine renders a mission text overlay at the top center of the screen. The text shows the current objective description. Rows: `GAME-UI-R004`.
- **FR-005**: The engine renders a settings panel with a volume slider and a mute toggle. Rows: `GAME-UI-R005`.

## Success Criteria

- **SC-001**: The main menu renders within one hundred milliseconds of engine load. Rows: `GAME-UI-R001.1`.
- **SC-002**: The wanted stars update within one frame of a wanted level change. Rows: `GAME-UI-R002.1`.
- **SC-003**: The mute toggle stops all audio. Rows: `GAME-UI-R005.1`.

## Assumptions

- The UI is rendered using HTML overlays on top of the WebGL canvas.
- The wanted stars use simple filled and empty star icons.
- The minimap uses a 2D canvas overlay.

## Why a new spec

No existing spec owns UI overlays, menus, HUD elements, or the settings panel. The platform spec owns render target creation only. This spec owns all visual UI elements the player sees.

## Scope and interfaces

Play. This spec is game play only and binds to no ecosystem row.

Owned behavior: main menu rendering, HUD overlay, minimap, mission text, and settings panel.
Dependencies: the wanted level (GAME-MECHANICS-R001) provides star count. The mission system (GAME-MECHANICS-R007) provides objective text. The tile map (GAME-SIMULATION-R001) provides minimap data.
Non-goals: pause menu, inventory screen, dialogue system, loading screen transitions, save/load UI.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-UI-R001 | Section 3 | T-501 |  |
| FR-002 | GAME-UI-R002 | Section 4 | T-502 |  |
| FR-003 | GAME-UI-R003 | Section 5 | T-503 |  |
| FR-004 | GAME-UI-R004 | Section 6 | T-504 |  |
| FR-005 | GAME-UI-R005 | Section 7 | T-505 |  |
