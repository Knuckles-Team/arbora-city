# GAME-ASSET-PROPS — Interior props and decorative assets

Owner: arbora-city.
Cross-repo IDs: `CITY-KIT-R001` (kit palette).
Public provenance: this specification.

## Outcome

All interior props, decorative items, and small game-world objects that are not part of the core kit (roads, buildings, vehicles) are modeled through the Blender connector pipeline.

## Asset Categories

| Category | Count | Description |
|----------|-------|-------------|
| `prop.electronics` | 5 | Computers, TV, monitor, phone, printer |
| `prop.furniture` | 6 | Desk, chair, sofa, bookshelf, lamp, cabinet |
| `prop.decoration` | 8 | Pictures, plants, vases, clocks, mirrors |
| `prop.construction` | 5 | Barriers, cones, scaffolding, ladders, crates |
| `prop.industry` | 5 | Machines, pipes, valves, drums, barrels |
| `prop.commerce` | 4 | Cash register, display cases, scales, signs |
| `prop.medical` | 3 | Bedside table, equipment, cart |

### User Scenarios & Testing

### User Story 1 — Interior props are created through Blender

A game dev creates furniture and electronics through the Blender connector MCP server.

**Acceptance Scenarios**:

1. **Given** the Blender connector MCP is running, **When** the dev calls `blender_generate_3d` with a prompt like "low-poly office desk with drawer", **Then** the model is exported as `prop.furniture.desk.glb`.
2. **Given** a prop model, **When** it is reviewed via the Blender connector, **Then** the review tool reports poly count and material count.

### User Story 2 — Props are placed in interior scenes

Props are placed in interior rooms using the Blender connector.

**Acceptance Scenarios**:

1. **Given** an interior room (from kit stage07), **When** the dev places props via `blender_execute_blender_code`, **Then** the room is furnished and renders correctly.
2. **Given** multiple props, **When** they are positioned, **Then** no two props occupy the same space.

## Requirements

- **FR-001**: All props follow the kit palette. Rows: `GAME-ASSET-PROPS-R001`, `GAME-ASSET-PROPS-R002`.
- **FR-002**: All props are low-poly with ≤ 1500 tris for LOD0. Rows: `GAME-ASSET-PROPS-R003`, `GAME-ASSET-PROPS-R004`.
- **FR-003**: All props have at least one interaction state (openable, usable). Rows: `GAME-ASSET-PROPS-R005`, `GAME-ASSET-PROPS-R006`.
- **FR-004**: All props export as GLB with embedded textures. Rows: `GAME-ASSET-PROPS-R007`, `GAME-ASSET-PROPS-R008`.

## Asset inventory (to be created)

| # | Asset ID | Category | Format | Poly Budget |
|---|----------|----------|--------|-------------|
| 1 | `prop.electronics.computer` | electronics | GLB | 1200 |
| 2 | `prop.electronics.tv` | electronics | GLB | 1000 |
| 3 | `prop.electronics.monitor` | electronics | GLB | 800 |
| 4 | `prop.electronics.phone` | electronics | GLB | 300 |
| 5 | `prop.electronics.printer` | electronics | GLB | 1000 |
| 6 | `prop.furniture.desk` | furniture | GLB | 1200 |
| 7 | `prop.furniture.chair` | furniture | GLB | 800 |
| 8 | `prop.furniture.sofa` | furniture | GLB | 1500 |
| 9 | `prop.furniture.bookshelf` | furniture | GLB | 1000 |
| 10 | `prop.furniture.lamp` | furniture | GLB | 400 |
| 11 | `prop.furniture.cabinet` | furniture | GLB | 1000 |
