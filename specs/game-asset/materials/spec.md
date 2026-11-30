# GAME-ASSET-MATERIALS — Texture system and material definitions

Owner: arbora-city.
Cross-repo IDs: `CITY-KIT-R001` (kit palette), `CONN-BLENDER-CONNECTOR-CONTENT-R008` (Blender node graphs).
Public provenance: this specification.

## Outcome

All visual materials used in the game follow a unified material system. Materials are defined in the kit palette, can be generated via Craft Suite API, and are applied through Blender connector node graphs.

## Material System

| Layer | Description | Blender Tool | Craft Suite |
|-------|-------------|--------------|-------------|
| Base colors | Diffuse/albedo maps | `blender_materials` | `craft_suite_omni_gen_image_models_handler` |
| Normal maps | Surface detail bumps | `blender_materials` | — |
| Roughness maps | Shine/matte variation | `blender_materials` | — |
| Metallic maps | Metal/non-metal | `blender_materials` | — |
| Emissive maps | Light-emitting surfaces | `blender_materials` | — |
| AO maps | Ambient occlusion | `blender_materials` | — |

### User Scenarios & Testing

### User Story 1 — Materials are generated via Craft Suite

A game dev generates a material texture via the Craft Suite API.

**Acceptance Scenarios**:

1. **Given** a material prompt like "weathered concrete wall, cracked, grey", **When** the dev calls `craft_suite_omni_gen_image_models_handler`, **Then** a seamless texture tile is returned.
2. **Given** a generated texture, **When** it is applied in Blender via `blender_execute_blender_code`, **Then** the material node graph is created and the mesh displays correctly.

### User Story 2 — Materials follow the kit palette

All materials use colors from the kit palette file.

**Acceptance Scenarios**:

1. **Given** the kit palette, **When** a material is created, **Then** all color values are within ±0.05 of a palette color.
2. **Given** an off-palette material, **When** the kit validates, **Then** the material is flagged as `OFF_PALETTE`.

## Requirements

- **FR-001**: All materials use the kit palette base colors. Rows: `GAME-ASSET-MATERIALS-R001`, `GAME-ASSET-MATERIALS-R002`.
- **FR-002**: All materials have at least diffuse and roughness maps. Rows: `GAME-ASSET-MATERIALS-R003`, `GAME-ASSET-MATERIALS-R004`.
- **FR-003**: All materials support PBR (Physically Based Rendering). Rows: `GAME-ASSET-MATERIALS-R005`, `GAME-ASSET-MATERIALS-R006`.
- **FR-004**: All materials are seamless tiling (except unique decals). Rows: `GAME-ASSET-MATERIALS-R007`, `GAME-ASSET-MATERIALS-R008`.

## Material palette (to be defined per kit palette)

| # | Material ID | Description | Blender Node Group |
|---|-------------|-------------|-------------------|
| 1 | `mat.concrete` | Standard concrete | PBR Base + Normal |
| 2 | `mat.concrete-dark` | Dark concrete | PBR Base + Normal |
| 3 | `mat.brick` | Red brick | PBR Base + Normal + AO |
| 4 | `mat.brick-painted` | White painted brick | PBR Base + Normal |
| 5 | `mat.wood` | Hardwood floor | PBR Base + Roughness |
| 6 | `mat.wood-dark` | Dark wood | PBR Base + Roughness |
| 7 | `mat.tile` | Ceramic tile | PBR Base + Roughness |
| 8 | `mat.glass` | Clear glass | PBR Base + Transmission |
| 9 | `mat.metal` | Steel/metal | PBR Base + Metallic + Roughness |
| 10 | `mat.metal-painted` | Painted metal | PBR Base + Metallic + Roughness |
| 11 | `mat.plastic` | Hard plastic | PBR Base + Roughness |
| 12 | `mat.rubber` | Rubber/tire | PBR Base + Roughness |
| 13 | `mat.fabric` | Cloth/fabric | PBR Base + Roughness |
| 14 | `mat.grass` | Grass | PBR Base + Normal + AO |
| 15 | `mat.water` | Water | PBR Base + Roughness + Emissive |
| 16 | `mat.sign-reflective` | Road sign | PBR Base + Emissive |
