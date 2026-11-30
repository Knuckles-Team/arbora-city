# GAME-ASSET-HUD — User interface visual assets

Owner: arbora-city.
Cross-repo IDs: `CITY-KIT-R001` (kit palette).
Public provenance: this specification.

## Outcome

All HUD elements (health bars, ammo counters, minimap, crosshairs, notification popups, menus) are designed as visual assets that follow the kit's visual style. HUD assets are created through the Craft Suite API or manually and integrated into the game engine.

## Asset Categories

| Category | Count | Description |
|----------|-------|-------------|
| `hud.health` | 3 | Health bar, crosshair, damage indicator |
| `hud.ammo` | 3 | Ammo counter, magazine display, weapon switch |
| `hud.minimap` | 4 | Map background, icons, compass, radar |
| `hud.menu` | 5 | Main menu, pause menu, inventory, settings, map |
| `hud.notification` | 4 | Alert, success, failure, info popup |
| `hud.cursor` | 3 | Default, pointer, text cursor |

### User Scenarios & Testing

### User Story 1 — HUD elements are designed via Craft Suite

A game dev creates a HUD element via the Craft Suite API.

**Acceptance Scenarios**:

1. **Given** a HUD prompt like "minimalist health bar, green gradient, dark background", **When** the dev calls `craft_suite_omni_gen_image_models_handler` with a HUD context, **Then** a PNG image is returned.
2. **Given** a generated HUD image, **When** it is reviewed via the Craft Suite API, **Then** the review tool reports dimensions, color count, and transparency.

### User Story 2 — HUD elements follow the kit style

All HUD elements use colors and shapes from the kit palette.

**Acceptance Scenarios**:

1. **Given** the kit palette, **When** a HUD element is created, **Then** all colors are from the palette.
2. **Given** a non-palette HUD element, **When** the kit validates, **Then** the element is flagged as `OFF_PALETTE`.

## Requirements

- **FR-001**: All HUD elements use the kit palette colors. Rows: `GAME-ASSET-HUD-R001`, `GAME-ASSET-HUD-R002`.
- **FR-002**: All HUD elements are PNG with transparency. Rows: `GAME-ASSET-HUD-R003`, `GAME-ASSET-HUD-R004`.
- **FR-003**: All HUD elements are ≥ 64px and ≤ 512px. Rows: `GAME-ASSET-HUD-R005`, `GAME-ASSET-HUD-R006`.
- **FR-004**: All HUD elements have a dark-mode variant. Rows: `GAME-ASSET-HUD-R007`, `GAME-ASSET-HUD-R008`.

## Asset inventory (to be created)

| # | Asset ID | Category | Size | Format |
|---|----------|----------|------|--------|
| 1 | `hud.health.bar` | health | 256x16 | PNG |
| 2 | `hud.health.crosshair` | health | 32x32 | PNG |
| 3 | `hud.health.damage` | health | 64x64 | PNG |
| 4 | `hud.ammo.counter` | ammo | 128x32 | PNG |
| 5 | `hud.ammo.magazine` | ammo | 64x64 | PNG |
| 6 | `hud.ammo.switch` | ammo | 128x32 | PNG |
| 7 | `hud.minimap.background` | minimap | 256x256 | PNG |
| 8 | `hud.minimap.icon` | minimap | 16x16 | PNG |
| 9 | `hud.minimap.compass` | minimap | 64x32 | PNG |
| 10 | `hud.minimap.radar` | minimap | 64x64 | PNG |
