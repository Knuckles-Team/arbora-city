## Header
- **Event ID**: ZONE-LAYOUT-R001
- **Title**: Zone Layout Specification
- **Category**: Levels / Zones
- **Status**: Proposed
- **Asset Owner**: Level Design Lead
- **Asset Type**: Zone template (JSON + Blender scene)
- **Target Platform**: Arbora City Engine v1.0
- **Blender Tool Call**: `blender_build_scenes` (zone composition)
- **Date Created**: 2026-11-29
- **Version**: 1.0

## User Scenarios & Acceptance Testing
- **US-1**: As a level designer, I want predefined zone layouts with required building families, road layouts, and props so that zones are consistent and production-ready.
- **US-2**: As a developer, I want zone definitions with population density and NPC spawn rates so that the simulation engine can use them.
- **US-3**: As a player, I want each zone to feel distinct with its own activity patterns and visual identity.

## Zone Types

### 1. Commercial Zone
| Property | Value |
|----------|-------|
| Required Buildings | shop-bakery, shop-mechanic, apartment (ground-floor commercial) |
| Road Layout | Shopping street (stage02: 12m wide, 4m sidewalk), Market square (stage02: circular plaza) |
| Required Props | streetlamp, bench, traffic-signal, billboard, trash-can, bus-stop |
| Population Density | High (500 NPCs/km² daytime) |
| NPC Spawn Rate | 0.8 spawn per second (daytime) |
| Day Activity | Shops open, market stalls, high foot traffic |
| Night Activity | Shops closed, reduced foot traffic, some bars/pubs |
| Kit Families | stage05 (arch: plinth, bay-solid, bay-window), stage10 (commerce: shop-bakery, shop-mechanic) |

### 2. Residential Zone
| Property | Value |
|----------|-------|
| Required Buildings | apartment (3-5 floor), rowhouse, detached-house, dormitory |
| Road Layout | Residential street (stage02: 8m wide, 2m sidewalk), Alley (stage02: narrow passage) |
| Required Props | streetlamp, bench, trash-can, mailbox, bicycle-stand, playground |
| Population Density | Medium (200 NPCs/km² daytime, 100 at night) |
| NPC Spawn Rate | 0.5 spawn per second |
| Day Activity | Commuters leaving, children at school, deliveries |
| Night Activity | Residents returning, quiet streets |
| Kit Families | stage06 (buildings: apartment, house), stage02 (props: mailbox, bench) |

### 3. Industrial Zone
| Property | Value |
|----------|-------|
| Required Buildings | factory, warehouse, workshop |
| Road Layout | Wide road (stage02: 16m wide, no sidewalk), Loading dock area |
| Required Props | traffic-signal, billboard, chain-link-fence, dumpster |
| Population Density | Low (50 NPCs/km², shifts only) |
| NPC Spawn Rate | 0.2 spawn per second |
| Day Activity | Shift workers, truck deliveries, machinery noise |
| Night Activity | Minimal activity, security patrols |
| Kit Families | stage11 (industry: factory, warehouse, workshop) |

### 4. Civic Zone
| Property | Value |
|----------|-------|
| Required Buildings | government-building, school, hospital, library, police-station, fire-station |
| Road Layout | Wide boulevard (stage02: 20m wide, 4m sidewalk each side) |
| Required Props | streetlamp, bench, trash-can, information-board, flag-pole |
| Population Density | Medium (150 NPCs/km² daytime, 50 at night) |
| NPC Spawn Rate | 0.4 spawn per second |
| Day Activity | Public visits, school children, government workers |
| Night Activity | Security staff, minimal public access |
| Kit Families | stage15 (civic: govt-building, school, hospital, library, police, fire) |

### 5. Recreational Zone
| Property | Value |
|----------|-------|
| Required Buildings | None (open spaces) |
| Road Layout | Pedestrian paths (stage02: 3m walkway), Park access road |
| Required Props | bench, trash-can, picnic-table, play-equipment, fountain |
| Population Density | Medium-High (300 NPCs/km² daytime, 100 at night) |
| NPC Spawn Rate | 0.6 spawn per second |
| Day Activity | Families, joggers, children playing |
| Night Activity | Couples, dog-walkers, reduced activity |
| Kit Families | stage16 (parks: bench, playground, fountain) |

### 6. Infrastructure Zone
| Property | Value |
|----------|-------|
| Required Buildings | power-plant, water-treatment, transit-hub |
| Road Layout | Access road only (stage02: 8m wide) |
| Required Props | chain-link-fence, traffic-signal, information-board |
| Population Density | Very Low (20 NPCs/km²) |
| NPC Spawn Rate | 0.1 spawn per second |
| Day Activity | Maintenance workers, transit users |
| Night Activity | Security patrols, minimal activity |
| Kit Families | stage09 (infrastructure: power-plant, water-treatment, transit) |

### 7. Special Zone
| Property | Value |
|----------|-------|
| Required Buildings | military-base, research-lab, slums, industrial-wasteland |
| Road Layout | Restricted access (varies by type) |
| Required Props | fence, guard-post, information-board (varies) |
| Population Density | Low to Medium (varies) |
| NPC Spawn Rate | 0.1-0.3 spawn per second |
| Day Activity | Restricted, specialized |
| Night Activity | Restricted, specialized |
| Kit Families | stage06 (buildings: apartment/military), stage11 (industry: waste) |

## Zone Data Structure (JSON)
```json
{
  "zone_id": "COM-001",
  "zone_type": "commercial",
  "name": "Market Street District",
  "dimensions_km": { "width": 0.5, "depth": 1.0, "height": 0.1 },
  "required_buildings": ["shop-bakery", "shop-mechanic", "apartment-commercial"],
  "road_layout": "shopping-street",
  "required_props": ["streetlamp", "bench", "traffic-signal", "billboard"],
  "population_density": 500,
  "npc_spawn_rate": 0.8,
  "day_activity": {
    "shop_open": true,
    "market_stalls": true,
    "foot_traffic": "high",
    "noise_level": "medium"
  },
  "night_activity": {
    "shop_open": false,
    "market_stalls": false,
    "foot_traffic": "low",
    "noise_level": "low",
    "bars_open": true
  },
  "kit_families": ["stage05", "stage10", "stage02"],
  "spawn_points": 8,
  "boundaries": {
    "north": { "type": "road", "name": "North Avenue" },
    "south": { "type": "road", "name": "South Street" },
    "east": { "type": "building-wall", "name": "Industrial Back" },
    "west": { "type": "water", "name": "River" }
  }
}
```

## Requirements
- FR-ZONE-R001: All zones must have a type (commercial, residential, industrial, civic, recreational, infrastructure, special)
- FR-ZONE-R002: All zones must have required building families from kit (stage05-stage18)
- FR-ZONE-R003: All zones must have required road layouts from kit (stage01, stage02, stage14)
- FR-ZONE-R004: All zones must have required props from kit (stage02, stage09, stage10, stage11)
- FR-ZONE-R005: All zones must have population density and NPC spawn rate specifications
- FR-ZONE-R006: All zones must have day and night activity patterns
- FR-ZONE-R007: All zones must have boundaries defined (road, water, building wall)
- FR-ZONE-R008: All zones must have spawn points configured
- FR-ZONE-R009: Zones must support composite types (e.g., residential-commercial mix)
- FR-ZONE-R010: Zone data must be serializable to JSON

## Success Criteria
- SC-ZONE-R001: All 7 zone types defined with complete specifications
- SC-ZONE-R002: Each zone has required building, road, and prop families
- SC-ZONE-R003: Each zone has population density and NPC spawn rate
- SC-ZONE-R004: Each zone has day and night activity patterns
- SC-ZONE-R005: Zone data is valid JSON with all required fields

## Asset Inventory
| ID | Name | Format | Category | Size Budget |
|----|------|--------|----------|-------------|
| COM-001 | Commercial Zone | JSON+GLB | Zone | < 5000 tris |
| RES-001 | Residential Zone | JSON+GLB | Zone | < 5000 tris |
| IND-001 | Industrial Zone | JSON+GLB | Zone | < 5000 tris |
| CIV-001 | Civic Zone | JSON+GLB | Zone | < 5000 tris |
| REC-001 | Recreational Zone | JSON+GLB | Zone | < 5000 tris |
| INF-001 | Infrastructure Zone | JSON+GLB | Zone | < 5000 tris |
| SPZ-001 | Special Zone | JSON+GLB | Zone | < 5000 tris |

## Traceability
| Requirement ID | Test ID |
|---------------|---------|
| FR-ZONE-R001 | TEST-ZONE-R001 |
| FR-ZONE-R002 | TEST-ZONE-R002 |
| FR-ZONE-R003 | TEST-ZONE-R003 |
| FR-ZONE-R004 | TEST-ZONE-R004 |
| FR-ZONE-R005 | TEST-ZONE-R005 |
| FR-ZONE-R006 | TEST-ZONE-R006 |
| FR-ZONE-R007 | TEST-ZONE-R007 |
| FR-ZONE-R008 | TEST-ZONE-R008 |
| FR-ZONE-R009 | TEST-ZONE-R009 |
| FR-ZONE-R010 | TEST-ZONE-R010 |
