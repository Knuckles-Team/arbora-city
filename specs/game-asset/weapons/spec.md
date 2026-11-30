# GAME-ASSET-WEAPONS — 3D weapon models for gameplay

Owner: arbora-city.
Cross-repo IDs: `CITY-KIT-R001` (kit palette).
Public provenance: this specification.

## Outcome

Every weapon type in the game has a 3D model built through the Blender connector pipeline. Models are low-poly, follow the kit palette, and support attachments and damage states.

## Asset Categories

| Category | Count | Weapon Types |
|----------|-------|--------------|
| `weapon.pistol` | 3 | Compact, Standard, Deagle |
| `weapon.rifle` | 4 | Assault, Battle, DMR, Light MG |
| `weapon Shotgun` | 3 | Pump, Semi-auto, Automatic |
| `weapon.smgs` | 3 | SMG, Submachine, Micro |
| `weapon.sniper` | 2 | Bolt-action, Semi-auto |
| `weapon.melee` | 4 | Knife, Bat, Crowbar, Shovel |
| `weapon.explosive` | 3 | Grenade, Rocket, Mine |

### User Scenarios & Testing

### User Story 1 — A weapon model is created through Blender

A game dev creates a weapon model through the Blender connector MCP server.

**Acceptance Scenarios**:

1. **Given** the Blender connector MCP is running, **When** the dev calls `blender_generate_3d` with a prompt like "low-poly assault rifle, military green", **Then** the model is exported as `weapon.rifle.assault.glb`.
2. **Given** a weapon model, **When** attachments are added (sight, grip, magazine), **Then** each attachment is a separate mesh that can be toggled.

### User Story 2 — Weapon damage states are visualized

A weapon model shows damage through color/mesh changes.

**Acceptance Scenarios**:

1. **Given** a weapon at 100% condition, **When** damage is applied, **Then** the model shows scratches and rust.
2. **Given** a weapon at 0% condition, **When** it is inspected, **Then** the model shows severe damage (dents, missing parts).

## Requirements

- **FR-001**: All weapon models follow the kit palette. Rows: `GAME-ASSET-WEAPONS-R001`, `GAME-ASSET-WEAPONS-R002`.
- **FR-002**: All weapon models are low-poly with ≤ 3000 tris for LOD0. Rows: `GAME-ASSET-WEAPONS-R003`, `GAME-ASSET-WEAPONS-R004`.
- **FR-003**: All weapons support attachment variants. Rows: `GAME-ASSET-WEAPONS-R005`, `GAME-ASSET-WEAPONS-R006`.
- **FR-004**: All weapons have a first-person view model (simpler LOD). Rows: `GAME-ASSET-WEAPONS-R007`, `GAME-ASSET-WEAPONS-R008`.
- **FR-005**: All weapons export as GLB with embedded textures. Rows: `GAME-ASSET-WEAPONS-R009`, `GAME-ASSET-WEAPONS-R010`.

## Asset inventory (to be created)

| # | Asset ID | Type | Format | Poly Budget |
|---|----------|------|--------|-------------|
| 1 | `weapon.pistol.compact` | pistol | GLB | 2000 |
| 2 | `weapon.pistol.standard` | pistol | GLB | 2000 |
| 3 | `weapon.pistol.deagle` | pistol | GLB | 2500 |
| 4 | `weapon.rifle.assault` | rifle | GLB | 3000 |
| 5 | `weapon.rifle.battle` | rifle | GLB | 3000 |
| 6 | `weapon.rifle.dmr` | rifle | GLB | 2800 |
| 7 | `weapon.rifle.light-mg` | rifle | GLB | 3200 |
| 8 | `weapon.shotgun.pump` | shotgun | GLB | 2500 |
| 9 | `weapon.shotgun.semi-auto` | shotgun | GLB | 2500 |
| 10 | `weapon.shotgun.auto` | shotgun | GLB | 2800 |
| 11 | `weapon.smgs.standard` | smg | GLB | 2200 |
| 12 | `weapon.smgs.micro` | smg | GLB | 2000 |
| 13 | `weapon.sniper.bolt-action` | sniper | GLB | 2800 |
| 14 | `weapon.sniper.semi-auto` | sniper | GLB | 2600 |
| 15 | `weapon.melee.knife` | melee | GLB | 800 |
| 16 | `weapon.melee.bat` | melee | GLB | 800 |
| 17 | `weapon.melee.crowbar` | melee | GLB | 800 |
| 18 | `weapon.melee.shovel` | melee | GLB | 800 |
| 19 | `weapon.explosive.grenade` | explosive | GLB | 500 |
| 20 | `weapon.explosive.rocket` | explosive | GLB | 1000 |
| 21 | `weapon.explosive.mine` | explosive | GLB | 600 |
