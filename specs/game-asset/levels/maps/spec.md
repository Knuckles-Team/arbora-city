## Header
- **Event ID**: MAP-TEMPLATE-R001
- **Title**: Map Template Specification
- **Category**: Levels / Maps
- **Status**: Proposed
- **Asset Owner**: Level Design Lead
- **Asset Type**: Map template (JSON + GLB)
- **Target Platform**: Arbora City Engine v1.0
- **Blender Tool Call**: `blender_build_scenes` (map layer composition)
- **Date Created**: 2026-11-29
- **Version**: 1.0

## Map Types

### 1. Full City Overview Map
| Property | Value |
|----------|-------|
| Zoom Levels | 0 (region) - 5 (street level) |
| Dimensions | 10km x 10km (full city) |
| Layer Structure | Roads, Buildings, Props, Points of Interest, Zones |
| Dynamic Updates | Construction progress, events, zone changes |
| Minimap Integration | Base layer for zoom-out view |

### 2. District Maps
| Property | Value |
|----------|-------|
| Zoom Levels | 0 (district) - 4 (street level) |
| Dimensions | 1-2km x 1-2km |
| Layer Structure | Buildings, Props, Points of Interest, Zones |
| Dynamic Updates | Zone changes, event markers |
| Minimap Integration | Detail view when player enters district |

### 3. Building Floor Plans
| Property | Value |
|----------|-------|
| Zoom Levels | 0 (building) - 3 (room detail) |
| Dimensions | Per building (varies, 20m x 20m to 100m x 100m) |
| Layer Structure | Walls, Doors, Rooms, Furniture, Props |
| Dynamic Updates | Interior modifications, furniture changes |
| Minimap Integration | Interior navigation overlay |

### 4. Interior Room Maps
| Property | Value |
|----------|-------|
| Zoom Levels | 0 (room) - 2 (item detail) |
| Dimensions | Per room (5m x 5m to 15m x 20m) |
| Layer Structure | Walls, Doorways, Furniture, Props, Lighting |
| Dynamic Updates | Furniture movement, NPC positions |
| Minimap Integration | Close-up navigation for interior |

### 5. Navigation Waypoint Overlays
| Property | Value |
|----------|-------|
| Zoom Levels | N/A (overlay only) |
| Dimensions | Dynamic (follows player path) |
| Layer Structure | Waypoint path, POI markers, distance indicators |
| Dynamic Updates | Real-time path recalculations |
| Minimap Integration | Active route display |

## Map Data Structure (JSON)
```json
{
  "map_id": "CITY-001",
  "map_type": "full_overview",
  "name": "Arbora City Overview",
  "dimensions_m": { "width": 10000, "depth": 10000 },
  "zoom_levels": 6,
  "layers": [
    { "layer": "roads", "type": "line", "color": "#666666", "thickness": 2 },
    { "layer": "buildings", "type": "polygon", "color": "#333333", "outline": "#888888" },
    { "layer": "props", "type": "icon", "color": "#aaaaaa" },
    { "layer": "poi", "type": "icon", "color": "#ffcc44" },
    { "layer": "zones", "type": "filled_polygon", "color": "zone_tint" }
  ],
  "dynamic_updates": {
    "construction": { "enabled": true, "update_interval": "30min" },
    "events": { "enabled": true, "real_time": true },
    "zone_changes": { "enabled": true, "update_interval": "1day" }
  },
  "minimap_integration": {
    "always_visible": false,
    "toggle_key": "M",
    "auto_show_on_enter": true,
    "auto_show_on_map_change": true
  }
}
```

## Requirements
- FR-MAP-R001: All map types must have zoom level specifications (0-N)
- FR-MAP-R002: All maps must have layer structure (roads, buildings, props, POI, zones)
- FR-MAP-R003: All maps must have dimensions and scale specifications
- FR-MAP-R004: All maps must have dynamic update systems (construction, events, zone changes)
- FR-MAP-R005: All maps must integrate with game HUD minimap system
- FR-MAP-R006: Navigation waypoint overlays must support real-time path updates
- FR-MAP-R007: Map data must be serializable to JSON with full layer info
- FR-MAP-R008: Maps must support zone tint colors for visual distinction
- FR-MAP-R009: Map data must include POI layer with named points of interest
- FR-MAP-R010: Interior maps must support multiple floor levels

## Success Criteria
- SC-MAP-R001: All 5 map types fully specified
- SC-MAP-R002: Each map has zoom levels, layers, and dimensions
- SC-MAP-R003: Maps integrate with game HUD minimap
- SC-MAP-R004: Maps support dynamic updates (construction, events, zones)
- SC-MAP-R005: All map data is valid JSON

## Asset Inventory
| ID | Name | Format | Category | Size Budget |
|----|------|--------|----------|-------------|
| CITY-001 | Full City Map | JSON+GLB | Map | < 10000 tris |
| DIST-001 | District Map | JSON+GLB | Map | < 5000 tris |
| FLR-001 | Floor Plan | JSON+GLB | Map | < 2000 tris |
| ROOM-001 | Room Map | JSON+GLB | Map | < 1000 tris |
| WP-001 | Waypoint Overlay | JSON | Overlay | N/A (data) |

## Traceability
| Requirement ID | Test ID |
|---------------|---------|
| FR-MAP-R001 | TEST-MAP-R001 |
| FR-MAP-R002 | TEST-MAP-R002 |
| FR-MAP-R003 | TEST-MAP-R003 |
| FR-MAP-R004 | TEST-MAP-R004 |
| FR-MAP-R005 | TEST-MAP-R005 |
| FR-MAP-R006 | TEST-MAP-R006 |
| FR-MAP-R007 | TEST-MAP-R007 |
| FR-MAP-R008 | TEST-MAP-R008 |
| FR-MAP-R009 | TEST-MAP-R009 |
| FR-MAP-R010 | TEST-MAP-R010 |
