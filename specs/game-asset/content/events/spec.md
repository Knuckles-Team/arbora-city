## Header
- **Event ID**: WORLD-EVENTS-R001
- **Title**: World Events System Specification
- **Category**: Content / Events
- **Status**: Proposed
- **Asset Owner**: Narrative Lead
- **Asset Type**: Event template data (JSON)
- **Target Platform**: Arbora City Engine v1.0
- **Blender Tool Call**: N/A (data-driven)
- **Date Created**: 2026-11-29
- **Version**: 1.0

## User Scenarios & Acceptance Testing
- **US-1**: As a game designer, I want world events that change NPC behavior, visual appearance, and gameplay rules so that the world feels alive and dynamic.
- **US-2**: As a player, I want festivals and disasters to occur at realistic times so that the world feels authentic and engaging.
- **US-3**: As a developer, I want event triggers with time/conditions/random elements so that events can be scheduled or randomized.
- **US-4**: As a player, I want visual changes during events (decorations, weather effects, NPC costumes) so that events are immersive.

## Event Types

### 1. Festival Events
| ID | Name | Duration | Frequency | Trigger | Visual Changes | Gameplay Effects |
|----|------|----------|-----------|---------|----------------|------------------|
| FEST-001 | Harvest Festival | 3 days | Seasonal | Calendar date | Banners, decorations, NPC costumes (harvest) | Shop prices +20%, special vendor spawns |
| FEST-002 | Carnival | 2 days | Monthly | Random (70% chance) | Lights, rides, decorations | Minigames available, NPC mood +30% |
| FEST-003 | Concert Night | 1 day | Weekly | Calendar time | Stage setup, crowd lighting, special NPCs | Music zone active, crowd density +50% |
| FEST-004 | Parade | 4 hours | Quarterly | Calendar date | Parade route, floats, marching NPCs | Road closures, parade route NPCs |
| FEST-005 | Sports Tournament | 5 days | Biannual | Calendar date | Sports fields, scoreboards, team banners | Team events, betting mini-game |

### 2. Natural Events
| ID | Name | Duration | Frequency | Trigger | Visual Changes | Gameplay Effects |
|----|------|-----------|-----------|---------|----------------|------------------|
| NAT-001 | Thunderstorm | 15-60 min | Seasonal | Weather system | Lightning, heavy rain, wind | Slippery surfaces, lightning strikes, NPC shelter |
| NAT-002 | Heatwave | 2-3 days | Seasonal | Calendar | Heat haze, dry landscape, bright sun | Stamina drain +50%, water shop demand +40% |
| NAT-003 | Cold Snap | 1-2 days | Seasonal | Calendar | Frost, snow, blue tint | Warmth required, fire demand +60% |
| NAT-004 | Dense Fog | 30-120 min | Seasonal | Weather system | Visibility -80%, fog particles | Navigation harder, NPC movement slower |
| NAT-005 | Strong Wind | 1-4 hours | Seasonal | Weather system | Debris flying, clothes flapping, dust | Balance check on walk, loose items fly away |

### 3. Crime Events
| ID | Name | Duration | Frequency | Trigger | Visual Changes | Gameplay Effects |
|----|------|----------|-----------|---------|----------------|------------------|
| CRIM-001 | Mugging | 2-5 min | Random (daily) | Random NPC + proximity | Police tape, crowd gathering, NPC distressed | Witness report, evidence collection, police arrival |
| CRIM-002 | Robbery | 5-15 min | Random (weekly) | Bank/shop + proximity | Police, getaway vehicle, evidence | Witness, police response, loot recovery mission |
| CRIM-003 | Car Chase | 3-10 min | Random (biweekly) | Vehicle spawn | Police sirens, car skid marks, debris | Police pursuit available, road closures |
| CRIM-004 | Gang Fight | 2-8 min | Random (daily) | District spawn | Multiple NPCs fighting, scattered items | Police response, witness accounts, possible injury |
| CRIM-005 | Heist | 15-30 min | Random (monthly) | High-value target | Multiple NPCs in masks, getaway plan | Major police response, investigation mission chain |

### 4. Economic Events
| ID | Name | Duration | Frequency | Trigger | Visual Changes | Gameplay Effects |
|----|------|----------|-----------|---------|----------------|------------------|
| ECON-001 | Market Crash | 1 day | Random (annual) | Economic system | News tickers, distressed NPCs | Shop prices -30%, wealth check events |
| ECON-002 | Trade Boom | 2 days | Random (annual) | Economic system | Busy shops, more NPCs | Shop prices +15%, spawn density +20% |
| ECON-003 | Price Spike | 3-6 hours | Random (monthly) | Supply chain event | Empty shelves, queuing NPCs | Specific items +100% price, item shortage |
| ECON-004 | Factory Closure | 3+ days | Random (rare) | Economic system | Closed factory signs, laid-off NPCs | Local employment -20%, NPC mood -15% |

### 5. Political Events
| ID | Name | Duration | Frequency | Trigger | Visual Changes | Gameplay Effects |
|----|------|----------|-----------|---------|----------------|------------------|
| POL-001 | Election | 7 days | Biennial | Calendar date | Campaign posters, rallies | Voting mini-game, NPC political opinions |
| POL-002 | Protest | 2-8 hours | Random (quarterly) | Political system | Protest signs, crowd formation | Road closures, police presence, NPC dialogue change |
| POL-003 | Policy Change | 1 day | Random (annual) | Political system | News tickers, updated signs | Gameplay rule changes, NPC behavior shifts |
| POL-004 | Diplomatic Visit | 1 day | Random (rare) | Political system | Flag displays, security details | NPC attitude changes based on nation |

## Event Structure (JSON Schema)
Each event follows this template:
```json
{
  "event_id": "FEST-001",
  "event_type": "festival",
  "title": "Harvest Festival",
  "description": "Annual celebration of the autumn harvest with food stalls and games",
  "trigger": {
    "type": "calendar",
    "month": 9,
    "day_start": 15,
    "day_end": 17,
    "hour_start": 8,
    "hour_end": 22
  },
  "duration_hours": 14,
  "visual_changes": {
    "decorations": ["banners", "garlands", "corn-piles"],
    "npc_costumes": "harvest-themes",
    "lighting": "warm_golden",
    "weather_modifiers": {
      "clear_sky": true,
      "sunny": true
    }
  },
  "gameplay_effects": {
    "shop_price_modifier": 1.2,
    "npc_mood_modifier": 0.3,
    "spawn_density_modifier": 1.2,
    "special_vendors": ["harvest-crop", "cider-maker", "pie-baker"],
    "road_closures": [],
    "mission_unlock": ["harvest-quest", "pie-contest"]
  },
  "progression": {
    "phases": [
      { "phase": "setup", "duration_hours": 2, "description": "Preparation phase - vendors setting up" },
      { "phase": "peak", "duration_hours": 10, "description": "Peak festival - all activities active" },
      { "phase": "wrapup", "duration_hours": 2, "description": "Cleanup phase - vendors packing up" }
    ]
  },
  "zone_restrictions": {
    "active_zones": ["commercial"],
    "inactive_zones": ["military", "industrial"]
  }
}
```

## Requirements
- FR-EVENT-R001: All events must have a trigger type (calendar, random, condition, conditional)
- FR-EVENT-R002: All events must have visual changes (decorations, NPC costumes, lighting, weather)
- FR-EVENT-R003: All events must have gameplay effects (price modifiers, spawn changes, mission unlocks)
- FR-EVENT-R004: All events must have progression phases (setup, peak, wrapup)
- FR-EVENT-R005: All events must have zone restrictions (where they apply)
- FR-EVENT-R006: All events must have duration and frequency specifications
- FR-EVENT-R007: Event triggers must support calendar, random, and condition-based types
- FR-EVENT-R008: Event visual changes must be JSON-configurable with decoration types
- FR-EVENT-R009: Event gameplay effects must include price modifiers, spawn modifiers, mission unlocks
- FR-EVENT-R010: Event progression must support at least 3 phases
- FR-EVENT-R011: Events must have a zone_restriction system for geographic scoping
- FR-EVENT-R012: Events must have a priority system (high, medium, low) for conflict resolution
- FR-EVENT-R013: Overlapping events must be resolved by priority
- FR-EVENT-R014: Events must be logged with start/end timestamps

## Success Criteria
- SC-EVENT-R001: Festival events produce visible visual changes (decorations, NPCs)
- SC-EVENT-R002: Natural events affect gameplay (movement, stamina, visibility)
- SC-EVENT-R003: Crime events generate witness accounts and police response
- SC-EVENT-R004: Economic events change shop prices and NPC behavior
- SC-EVENT-R005: Political events trigger voting and dialogue changes
- SC-EVENT-R006: All events have at least 3 progression phases
- SC-EVENT-R007: Event system supports 20+ unique event templates
- SC-EVENT-R008: Events can run concurrently with priority resolution

## Content Structure
### 5 Festival Events
### 5 Natural Events
### 5 Crime Events
### 4 Economic Events
### 4 Political Events
### Total: 23 unique event templates
### Each with: trigger, visual changes, gameplay effects, progression phases, zone restrictions

## Blender Integration
Events are data-driven (no Blender modeling required). However:
- Decoration assets (banners, flags, stage props) use `blender_generate_3d`
- NPC costume changes use clothing asset references
- Lighting changes use `craft_suite_omni_gen_image_models_handler` for mood reference images

## Asset Inventory
| ID | Name | Format | Category | Size Budget |
|----|------|--------|----------|-------------|
| FEST-001 | Harvest Festival | JSON | Festival | N/A (data) |
| FEST-002 | Carnival | JSON | Festival | N/A (data) |
| FEST-003 | Concert Night | JSON | Festival | N/A (data) |
| FEST-004 | Parade | JSON | Festival | N/A (data) |
| FEST-005 | Sports Tournament | JSON | Festival | N/A (data) |
| NAT-001 | Thunderstorm | JSON | Natural | N/A (data) |
| NAT-002 | Heatwave | JSON | Natural | N/A (data) |
| NAT-003 | Cold Snap | JSON | Natural | N/A (data) |
| NAT-004 | Dense Fog | JSON | Natural | N/A (data) |
| NAT-005 | Strong Wind | JSON | Natural | N/A (data) |
| CRIM-001 | Mugging | JSON | Crime | N/A (data) |
| CRIM-002 | Robbery | JSON | Crime | N/A (data) |
| CRIM-003 | Car Chase | JSON | Crime | N/A (data) |
| CRIM-004 | Gang Fight | JSON | Crime | N/A (data) |
| CRIM-005 | Heist | JSON | Crime | N/A (data) |
| ECON-001 | Market Crash | JSON | Economic | N/A (data) |
| ECON-002 | Trade Boom | JSON | Economic | N/A (data) |
| ECON-003 | Price Spike | JSON | Economic | N/A (data) |
| ECON-004 | Factory Closure | JSON | Economic | N/A (data) |
| POL-001 | Election | JSON | Political | N/A (data) |
| POL-002 | Protest | JSON | Political | N/A (data) |
| POL-003 | Policy Change | JSON | Political | N/A (data) |
| POL-004 | Diplomatic Visit | JSON | Political | N/A (data) |

## Traceability
| Requirement ID | Test ID |
|---------------|---------|
| FR-EVENT-R001 | TEST-WORLD-EVENTS-R001 |
| FR-EVENT-R002 | TEST-WORLD-EVENTS-R002 |
| FR-EVENT-R003 | TEST-WORLD-EVENTS-R003 |
| FR-EVENT-R004 | TEST-WORLD-EVENTS-R004 |
| FR-EVENT-R005 | TEST-WORLD-EVENTS-R005 |
| FR-EVENT-R006 | TEST-WORLD-EVENTS-R006 |
| FR-EVENT-R007 | TEST-WORLD-EVENTS-R007 |
| FR-EVENT-R008 | TEST-WORLD-EVENTS-R008 |
| FR-EVENT-R009 | TEST-WORLD-EVENTS-R009 |
| FR-EVENT-R010 | TEST-WORLD-EVENTS-R010 |
| FR-EVENT-R011 | TEST-WORLD-EVENTS-R011 |
| FR-EVENT-R012 | TEST-WORLD-EVENTS-R012 |
| FR-EVENT-R013 | TEST-WORLD-EVENTS-R013 |
| FR-EVENT-R014 | TEST-WORLD-EVENTS-R014 |
