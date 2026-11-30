## Header
- **Event ID**: SPAWN-SYSTEM-R001
- **Title**: Spawn System Specification
- **Category**: Levels / Spawn
- **Status**: Proposed
- **Asset Owner**: Systems Design Lead
- **Asset Type**: Spawn template (JSON)
- **Target Platform**: Arbora City Engine v1.0
- **Blender Tool Call**: N/A (data-driven)
- **Date Created**: 2026-11-29
- **Version**: 1.0

## Spawn Point Types
| ID | Type | Location | Description |
|----|------|----------|-------------|
| SPAWN-01 | Street | Road network | On-road spawn, facing road direction |
| SPAWN-02 | Rooftop | Building tops | On-building spawn, facing outward |
| SPAWN-03 | Garage | Building ground | Indoor spawn, vehicle accessible |
| SPAWN-04 | Interior | Building inside | Interior spawn, near entrance |
| SPAWN-05 | Vehicle Seat | Parked vehicle | Vehicle spawn, seated position |
| SPAWN-06 | Water Edge | Water boundary | Spawn on shore, facing water |
| SPAWN-07 | Park Entrance | Park gateway | Spawn at park entrance, facing inward |
| SPAWN-08 | Rooftop Park | Park building top | Rooftop spawn over park area |

## Spawn Rules
| Rule Type | Description | Parameters |
|-----------|-------------|------------|
| faction-based | Spawn NPC based on faction alignment | faction_id, spawn_probability |
| proximity-based | Prevent spawns too close to player | min_distance: 20m, max_distance: 500m |
| role-based | Spawn based on NPC role requirements | role: merchant, guard, civilian |
| event-based | Spawn only during specific events | event_id, spawn_count |

## Spawn Timing
| Mode | Description | Default Timer |
|------|-------------|---------------|
| immediate | Spawn as soon as conditions met | 0s |
| queued | Add to spawn queue, process in order | 2s queue delay |
| respawn timer | Respawn after death, with delay | 30-120s based on role |

## Spawn Prevention
| Protection | Description | Threshold |
|------------|-------------|------------|
| spawn_camping | Prevent NPCs spawning near player in combat | min_distance: 50m, duration: 60s |
| distance_threshold | Prevent spawns too far from active zone | max_distance: 500m |
| density_cap | Limit total NPCs in zone | max_npcs_per_km²: 500 |
| role_balance | Maintain role distribution in spawn pool | role_ratio: merchant:guard:civilian = 1:3:20 |

## Requirements
- FR-SPAWN-R001: All spawn point types must have location and orientation specifications
- FR-SPAWN-R002: All spawn rules must be configurable (faction, proximity, role, event)
- FR-SPAWN-R003: Spawn timing must support immediate, queued, and respawn timer modes
- FR-SPAWN-R004: Spawn prevention must include spawn camping protection and density caps
- FR-SPAWN-R005: Spawn data must be serializable to JSON

## Success Criteria
- SC-SPAWN-R001: All 8 spawn point types defined
- SC-SPAWN-R002: Spawn rules support all 4 rule types
- SC-SPAWN-R003: Spawn timing supports all 3 modes
- SC-SPAWN-R004: Spawn prevention includes all 4 protection types

## Asset Inventory
| ID | Name | Format | Category | Size Budget |
|----|------|--------|----------|-------------|
| SPAWN-01 | Street Spawn | JSON | Spawn Point | N/A |
| SPAWN-02 | Rooftop Spawn | JSON | Spawn Point | N/A |
| SPAWN-03 | Garage Spawn | JSON | Spawn Point | N/A |
| SPAWN-04 | Interior Spawn | JSON | Spawn Point | N/A |
| SPAWN-05 | Vehicle Seat | JSON | Spawn Point | N/A |
| SPAWN-06 | Water Edge | JSON | Spawn Point | N/A |
| SPAWN-07 | Park Entrance | JSON | Spawn Point | N/A |
| SPAWN-08 | Rooftop Park | JSON | Spawn Point | N/A |

## Traceability
| Requirement ID | Test ID |
|---------------|---------|
| FR-SPAWN-R001 | TEST-SPAWN-R001 |
| FR-SPAWN-R002 | TEST-SPAWN-R002 |
| FR-SPAWN-R003 | TEST-SPAWN-R003 |
| FR-SPAWN-R004 | TEST-SPAWN-R004 |
| FR-SPAWN-R005 | TEST-SPAWN-R005 |
