# GAME-ASSET-CHARACTERS — 3D character models for NPCs and player

Owner: arbora-city.
Cross-repo IDs: `CITY-KIT-R001` (kit palette), `CONN-BLENDER-CONNECTOR-CONTENT-R008` (Blender review).
Public provenance: this specification.

## Outcome

Every NPC character and player avatar in the city is represented by a low-poly 3D model built through the Blender connector pipeline. Models follow the kit palette, use the same LOD system, and are exported as GLB files. Characters have a base pose, a walk cycle, and faction color variants.

## Asset Categories

| Category | Count | Blender Tool | Craft Suite |
|----------|-------|--------------|-------------|
| `character.agent` (worker, dev, analyst) | 3 | `blender_build_scenes` | `craft_suite_generate_image_models_handler` |
| `character.player` (first-person, third-person) | 2 | `blender_build_scenes` | — |
| `character.npc-civilian` (shopper, commuter, worker) | 4 | `blender_build_scenes` | — |
| `character.npc-official` (police, medic, fire) | 3 | `blender_build_scenes` | — |
| `character.npc-specialist` (mechanic, chef, engineer) | 4 | `blender_build_scenes` | — |
| `character.facial-expressions` (idle, happy, angry, sad) | 4 | `blender_rig_animate` | — |
| `character.walk-cycle` (standard, fast, lazy) | 3 | `blender_rig_animate` | — |
| `character.interact-anim` (shop, read, drive) | 4 | `blender_rig_animate` | — |

## User Scenarios & Testing

### User Story 1 — A new NPC model gets created through Blender MCP

A game dev writes a prompt for an NPC model through the Blender connector MCP server.

**Acceptance Scenarios**:

1. **Given** the Blender connector MCP is running on `localhost:9876`, **When** the dev calls `blender_generate_3d` with a prompt like "low-poly worker character, blue shirt, tool belt", **Then** the model is exported as `character.agent.worker.glb` under the kit output root.
2. **Given** a generated model, **When** it is reviewed via the Blender connector, **Then** the review tool reports poly count, material count, and bounding box.

### User Story 2 — Character animations are created in Blender

A game dev rigs a character model and creates walk/run animations through the MCP server.

**Acceptance Scenarios**:

1. **Given** a character GLB, **When** the dev calls `blender_execute_blender_code` with armature setup, **Then** the model gains an armature with bones for spine, limbs, head.
2. **Given** an armature, **When** the dev creates keyframes for a walk cycle, **Then** the animation exports as a separate GLB with the same mesh.

### User Story 3 — Faction color variants are generated via Craft Suite

A game dev uses the Craft Suite API to generate color variants for the same model.

**Acceptance Scenarios**:

1. **Given** a character model, **When** the dev calls `craft_suite_omni_gen_image_models_handler` with a texture prompt, **Then** a matching texture is generated.
2. **Given** a generated texture, **When** it is applied in Blender via `blender_execute_blender_code`, **Then** the variant exports as `character.agent.worker-police.glb`.

## Requirements

- **FR-001**: All character models use the kit palette colors. Rows: `GAME-ASSET-CHARACTERS-R001`, `GAME-ASSET-CHARACTERS-R002`.
- **FR-002**: All character models are low-poly with ≤ 5000 tris for LOD0. Rows: `GAME-ASSET-CHARACTERS-R003`, `GAME-ASSET-CHARACTERS-R004`.
- **FR-003**: All characters have at least one animation (idle). Rows: `GAME-ASSET-CHARACTERS-R005`, `GAME-ASSET-CHARACTERS-R006`.
- **FR-004**: All characters support faction color overrides via texture swap. Rows: `GAME-ASSET-CHARACTERS-R007`, `GAME-ASSET-CHARACTERS-R008`.
- **FR-005**: Character models are exported as GLB with embedded textures. Rows: `GAME-ASSET-CHARACTERS-R009`, `GAME-ASSET-CHARACTERS-R010`.

## Success Criteria

- **SC-001**: Every character model in the kit palette passes the poly budget gate. Rows: `GAME-ASSET-CHARACTERS-R003.1`.
- **SC-002**: All animations export as valid GLB with animation data. Rows: `GAME-ASSET-CHARACTERS-R005.1`.

## Why a new spec

The kit (specs/kit) covers environmental assets (roads, buildings, props, vehicles). This spec covers the living characters — NPCs, players, agents — that walk the streets, interact with buildings, and drive vehicles. These need separate rigging and animation workflows.

## Asset inventory (to be created)

| # | Asset ID | Family | Format | Poly Budget |
|---|----------|--------|--------|-------------|
| 1 | `character.agent.worker` | agent | GLB | 4000 |
| 2 | `character.agent.dev` | agent | GLB | 4000 |
| 3 | `character.agent.analyst` | agent | GLB | 4000 |
| 4 | `character.player.fps` | player | GLB | 3000 (arms only) |
| 5 | `character.player.tps` | player | GLB | 5000 |
| 6 | `character.npc-civilian.shopper` | civilian | GLB | 4500 |
| 7 | `character.npc-civilian.commuter` | civilian | GLB | 4500 |
| 8 | `character.npc-civilian.worker` | civilian | GLB | 4500 |
| 9 | `character.npc-civilian.tourist` | civilian | GLB | 4500 |
| 10 | `character.npc-office.police` | official | GLB | 5000 |
| 11 | `character.npc-office.medic` | official | GLB | 5000 |
| 12 | `character.npc-office.fire` | official | GLB | 5000 |
| 13 | `character.npc-specialist.mechanic` | specialist | GLB | 4500 |
| 14 | `character.npc-specialist.chef` | specialist | GLB | 4500 |
| 15 | `character.npc-specialist.engineer` | specialist | GLB | 4500 |
| 16 | `character.npc-specialist.barber` | specialist | GLB | 4500 |
| 17 | `character.npc-specialist.fisherman` | specialist | GLB | 4500 |
