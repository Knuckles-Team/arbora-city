# GAME-ASSET-LEVEL — Level design, maps, and zone assets

Owner: arbora-city.
Cross-repo IDs: `CITY-KIT-R001` (kit palette), `CITY-MAPPING-R001` (ecosystem mapping).
Public provenance: this specification.

## Outcome

All level design assets (maps, zones, biomes, districts) are structured as data files that define the layout, geometry, and content of game spaces. Levels are built by combining kit assets (roads, buildings, props) according to zone templates.

## Asset Categories

| Category | Count | Description |
|----------|-------|-------------|
| `level.zone` | 8 | Residential, commercial, industrial, civic, park, waterfront, dock, highway |
| `level.biome` | 7 | Urban, suburban, rural, forest, desert, arctic, coastal |
| `level.district` | 5 | Downtown, residential, industrial, port, suburbs |
| `level.map` | 4 | Full city, district overview, building floor, zone map |
| `level.spawn` | 6 | Street, rooftop, garage, interior, vehicle, water |
| `level.boundary` | 4 | Invisible walls, trigger zones, load zones, fade zones |

### User Scenarios & Testing

### User Story 1 — A level zone is created from templates

A game dev creates a zone layout by placing kit assets according to a template.

**Acceptance Scenarios**:

1. **Given** a zone template (residential block), **When** the dev calls `blender_execute_blender_code` with placement parameters, **Then** buildings, roads, and props are placed according to the template.
2. **Given** a placed zone, **When** it is validated, **Then** all required asset types are present (roads connect, buildings have entrances, props are within bounds).

### User Story 2 — Maps are generated from level data

A game dev generates a minimap for a zone from the level data.

**Acceptance Scenarios**:

1. **Given** a zone layout, **When** the minimap is generated, **Then** the map shows all buildings, roads, and points of interest.
2. **Given** a zone with multiple floors, **When** the minimap is generated, **Then** each floor is shown on a separate map tab.

## Requirements

- **FR-001**: All zones follow the kit palette and asset families. Rows: `GAME-ASSET-LEVEL-R001`, `GAME-ASSET-LEVEL-R002`.
- **FR-002**: All zones have a spawn point and at least one exit. Rows: `GAME-ASSET-LEVEL-R003`, `GAME-ASSET-LEVEL-R004`.
- **FR-003**: All maps are ≤ 2048px × 2048px. Rows: `GAME-ASSET-LEVEL-R005`, `GAME-ASSET-LEVEL-R006`.
- **FR-004**: All zones have boundary definitions. Rows: `GAME-ASSET-LEVEL-R007`, `GAME-ASSET-LEVEL-R008`.

## Level structure (templates to be created)

### Zone template (`data/levels/zones/{zone_id}.json`)
```json
{
  "id": "zone_residential_01",
  "type": "residential",
  "biome": "urban",
  "assets": {
    "buildings": ["building.apartment-rowhouse", "building.houses-detached"],
    "roads": ["road.straight-10", "road.cross-junction"],
    "props": ["prop.bench", "prop.streetlamp", "prop.planter"]
  },
  "spawn": { "type": "street", "position": { "x": 10, "y": 10, "z": 0 } },
  "boundaries": { "north": 200, "south": 0, "east": 200, "west": 0 }
}
```

### Map template (`data/levels/maps/{map_id}.json`)
```json
{
  "id": "map_district_downtown",
  "zones": ["zone_commercial_01", "zone_civic_01", "zone_waterfront_01"],
  "scale": 0.1,
  "center": { "x": 100, "y": 100, "z": 0 },
  "layers": ["roads", "buildings", "props", "poi"]
}
```
