# GAME-ASSET-VFX — Visual effects and particle systems

Owner: arbora-city.
Cross-repo IDs: `CITY-KIT-R001` (kit palette).
Public provenance: this specification.

## Outcome

All visual effects in the game (explosions, smoke, fire, water splashes, dust, sparks, etc.) are modeled as particle systems or animated meshes. VFX assets are created through the Blender connector pipeline and integrated into the rendering engine.

## Asset Categories

| Category | Count | Description |
|----------|-------|-------------|
| `vfx.explosion` | 3 | Small, medium, large explosions |
| `vfx.smoke` | 3 | White smoke, black smoke, fire smoke |
| `vfx.fire` | 2 | Small fire, large fire |
| `vfx.water` | 3 | Splash, stream, wave |
| `vfx.dust` | 2 | Dust cloud, dust trail |
| `vfx.spark` | 2 | Sparks, welding sparks |
| `vfx.damage` | 3 | Bullet hole, crack, debris |
| `vfx.lighting` | 2 | Lightning, flash |

### User Scenarios & Testing

### User Story 1 — VFX are created through Blender

A game dev creates a VFX asset through the Blender connector MCP server.

**Acceptance Scenarios**:

1. **Given** the Blender connector MCP is running, **When** the dev calls `blender_execute_blender_code` with particle system setup, **Then** a particle system is created with the specified emitter and particle count.
2. **Given** a VFX asset, **When** it is reviewed via the Blender connector, **Then** the review tool reports particle count, lifetime, and frame range.

### User Story 2 — VFX are integrated into the game engine

VFX assets are exported as GLB with animation data and integrated into the rendering engine.

**Acceptance Scenarios**:

1. **Given** a VFX GLB, **When** it is loaded by the game engine, **Then** the particle system plays on loop and respects the engine's LOD rules.
2. **Given** a VFX at distance, **When** the player moves away, **Then** the particle count is reduced according to the LOD level.

## Requirements

- **FR-001**: All VFX use the kit palette colors. Rows: `GAME-ASSET-VFX-R001`, `GAME-ASSET-VFX-R002`.
- **FR-002**: All VFX have a max particle count ≤ 1000 for LOD0. Rows: `GAME-ASSET-VFX-R003`, `GAME-ASSET-VFX-R004`.
- **FR-003**: All VFX have a clear start/end frame (not infinite loops without reset). Rows: `GAME-ASSET-VFX-R005`, `GAME-ASSET-VFX-R006`.
- **FR-004**: All VFX export as GLB with embedded animation data. Rows: `GAME-ASSET-VFX-R007`, `GAME-ASSET-VFX-R008`.

## Asset inventory (to be created)

| # | Asset ID | Category | Format | Poly Budget |
|---|----------|----------|--------|-------------|
| 1 | `vfx.explosion.small` | explosion | GLB | 200 particles |
| 2 | `vfx.explosion.medium` | explosion | GLB | 500 particles |
| 3 | `vfx.explosion.large` | explosion | GLB | 1000 particles |
| 4 | `vfx.smoke.white` | smoke | GLB | 300 particles |
| 5 | `vfx.smoke.black` | smoke | GLB | 300 particles |
| 6 | `vfx.smoke.fire` | smoke | GLB | 400 particles |
| 7 | `vfx.fire.small` | fire | GLB | 500 particles |
| 8 | `vfx.fire.large` | fire | GLB | 800 particles |
| 9 | `vfx.water.splash` | water | GLB | 200 particles |
| 10 | `vfx.water.stream` | water | GLB | 300 particles |
| 11 | `vfx.water.wave` | water | GLB | 400 particles |
