# GAME-ASSET-EQUIPMENT-TOOLS — Tool system, durability, and specializations

Owner: arbora-city.
Cross-repo IDs: `GAME-ASSET-INVENTORY` (inventory system), `GAME-ASSET-EQUIPMENT` (equipment base).
Public provenance: this specification.

## Outcome

Every tool in the game provides a measurable gameplay effect (e.g., faster repairs, higher lockpicking success rate, larger detection range), degrades with use through a durability system, and comes in graded tiers (student and professional). Tools occupy inventory slots and quick slots like any other equipment. Using a tool at a lower tier for a task it is not optimized for results in reduced effectiveness and faster wear.

## User Scenarios & Testing

### User Story 1 — Player uses a tool for its intended task (Priority: P1)

A player uses a tool to perform an action that benefits from that tool.

**Acceptance Scenarios**:

1. **Given** the player is holding a repair kit, **When** the player interacts with a damaged door mechanism, **Then** the repair is faster and more successful than using bare hands.
2. **Given** the player has a professional lockpick, **When** the player attempts to pick a level-2 lock, **Then** the lockpicking success chance is 70% instead of 30%.
3. **Given** the player has a flashlight, **When** the player enters a dark area, **Then** the illumination radius is 10 meters with professional grade.

### User Story 2 — Tools degrade with use (Priority: P1)

Tools wear down through repeated use.

**Acceptance Scenarios**:

1. **Given** a lockpick at 100% durability, **When** the player successfully picks 20 locks, **Then** the lockpick durability drops to 50%.
2. **Given** a tool at 10% durability, **When** the player uses it, **Then** the tool has a 10% chance of breaking (reaching 0%).
3. **Given** a broken tool, **When** the player tries to use it, **Then** the tool cannot be used and must be repaired or replaced.

### User Story 3 — Professional tools outperform student tools (Priority: P2)

Higher-grade tools provide better results and last longer.

**Acceptance Scenarios**:

1. **Given** a student-grade repair kit and a professional-grade repair kit, **When** the player repairs the same door with each, **Then** the professional kit completes the repair in half the time.
2. **Given** both kits at 100% durability, **When** the player performs 10 repairs with each, **Then** the student kit reaches 50% while the professional kit reaches 90%.
3. **Given** the player has a professional scanner, **When** the player scans a room, **Then** the scanner detects 2x more items than a student-grade scanner.

### User Story 4 — Radio enables NPC communication (Priority: P2)

Radio tools allow communication with NPCs and NPCs across distances.

**Acceptance Scenarios**:

1. **Given** the player has a radio equipped, **When** the player approaches an NPC, **Then** the player can initiate a voice conversation.
2. **Given** a professional radio, **When** the player attempts to contact a distant NPC, **Then** the communication range is 200m instead of 50m.

## Tool Types

| Type | ID Pattern | Primary Effect | Secondary Effect | Uses per Durability Point |
|------|-----------|----------------|-----------------|--------------------------|
| Repair Kit | `tool.repair-kit.*` | Repair speed +50% | Can repair vehicles | 1 repair per 2 pts |
| Lockpick | `tool.lockpick.*` | Lockpicking chance +20% | Can pick vehicles | 3 picks per 1 pt |
| Crowbar | `tool.crowbar.*` | Forced entry damage +25% | Can pry open containers | 1 use per 5 pts |
| Flashlight | `tool.flashlight.*` | Illumination radius +5m | Can blind enemies | Battery-based (separate) |
| Radio | `tool.radio.*` | Communication range +100m | Can track NPC signals | Battery-based (separate) |
| Med Kit | `tool.med-kit.*` | Health restoration +20 HP | Can treat injuries | 1 use per 10 pts (heals 20 HP) |
| Camera | `tool.camera.*` | Evidence quality +30% | Can photograph suspects | Battery-based (separate) |
| Scanner | `tool.scanner.*` | Detection range +25m | Can detect hidden items | Battery-based (separate) |
| Multi-tool | `tool.multi-tool.*` | General task bonus +10% | Can perform any tool task at 50% effectiveness | 1 use per 3 pts |
| Climbing Gear | `tool.climbing-gear.*` | Climbing speed +40% | Can climb otherwise impossible surfaces | 1 climb per 8 pts |

## Tool Grades (Specializations)

| Grade | Effectiveness | Durability | Durability Multiplier | Price Multiplier |
|-------|--------------|------------|----------------------|-----------------|
| Student | 60% of rated effect | 50 | 1x base | 0.5x |
| Standard | 100% of rated effect | 100 | 1x base | 1.0x |
| Professional | 130% of rated effect | 200 | 2x base | 2.5x |
| Masterwork | 160% of rated effect | 350 | 3x base | 5.0x |

### Grade Requirements

- **Student**: Available from basic vendors, starting gear.
- **Standard**: Available from most vendors, dropped by NPCs.
- **Professional**: Available from specialized vendors, rare drops, faction rewards.
- **Masterwork**: Unique items, boss drops, or crafted by masterwork crafters.

## Tool Durability

| Durability State | Threshold | Effect |
|-----------------|-----------|--------|
| Pristine | 100–80% | No penalty. Optimal performance. |
| Worn | 79–50% | 10% effectiveness reduction. Visual wear appears. |
| Damaged | 49–20% | 25% effectiveness reduction. Visual damage appears. |
| Critical | 19–1% | 50% effectiveness reduction. Risk of breaking on use. |
| Broken | 0% | Tool unusable. Must be repaired or replaced. |

### Repair Rules

| Repair Method | HP Restored | Time Required | Cost (base value) |
|--------------|-------------|--------------|-------------------|
| Bare hands / makeshift | 0% (cannot repair) | — | Free (but cannot repair) |
| Improvised repair | +5 to +10 | 30 seconds | Free (requires scrap) |
| Repair kit (standard) | +20 to +40 | 10 seconds | 1 repair kit item |
| Repair kit (professional) | +40 to +80 | 8 seconds | 1 repair kit item |
| Workbench (standard) | +25 to +60 | 5 seconds | 5% of tool value |
| Workbench (professional) | +50 to +100 | 3 seconds | 3% of tool value |

## Tool Effects Detail

### Repair Kit

| Grade | Repair Speed | Vehicle Repair | Durability |
|-------|-------------|----------------|------------|
| Student | +30% | No (max 10% vehicle repair) | 50 |
| Standard | +50% | Yes (up to 30% vehicle repair) | 100 |
| Professional | +80% | Yes (up to 60% vehicle repair) | 200 |
| Masterwork | +120% | Yes (up to 100% vehicle repair) | 350 |

### Lockpick

| Grade | Base Chance | Locks Per Durability | Pick Time |
|-------|------------|---------------------|-----------|
| Student | +10% | 5 per 1 pt | 3 seconds |
| Standard | +20% | 3 per 1 pt | 2 seconds |
| Professional | +35% | 2 per 1 pt | 1.5 seconds |
| Masterwork | +50% | 1 per 1 pt | 1 second |

### Crowbar

| Grade | Forced Entry Damage | Container Prying | Durability |
|-------|-------------------|-----------------|------------|
| Student | +15% | Standard | 80 |
| Standard | +25% | Standard | 120 |
| Professional | +40% | Reinforced containers | 200 |
| Masterwork | +60% | All containers, including blast doors | 300 |

### Flashlight

| Grade | Illumination Radius | Battery Duration | Strobe Effect |
|-------|-------------------|-----------------|---------------|
| Student | 5m | 1 hour | No |
| Standard | 10m | 3 hours | No |
| Professional | 20m | 8 hours | Yes |
| Masterwork | 30m | 24 hours | Yes, with SOS mode |

### Radio

| Grade | Communication Range | NPC Detection | Interference Resistance |
|-------|-------------------|--------------|------------------------|
| Student | 50m | ±25m | Low |
| Standard | 100m | ±50m | Medium |
| Professional | 200m | ±100m | High |
| Masterwork | 500m | ±250m | Very High |

### Med Kit

| Grade | Health Restored | Injury Treatment | Durability |
|-------|----------------|-----------------|------------|
| Student | +10 HP | No (health only) | 60 |
| Standard | +20 HP | Yes (minor injuries) | 100 |
| Professional | +40 HP | Yes (major injuries) | 200 |
| Masterwork | +75 HP | Yes (all injuries) | 300 |

### Camera

| Grade | Evidence Quality | Flash Range | Battery Duration |
|-------|-----------------|------------|-----------------|
| Student | +15% | 5m | 4 hours |
| Standard | +30% | 10m | 8 hours |
| Professional | +50% | 20m | 16 hours |
| Masterwork | +80% | 40m | 24 hours |

### Scanner

| Grade | Detection Range | Hidden Item Reveal | Scan Speed |
|-------|----------------|-------------------|-----------|
| Student | +15m | Partial (50%) | 5 seconds |
| Standard | +25m | Partial (50%) | 3 seconds |
| Professional | +40m | Full (100%) | 2 seconds |
| Masterwork | +60m | Full (100%) + details | 1 second |

### Multi-tool

| Grade | General Task Bonus | All-Task Capability | Durability |
|-------|-------------------|--------------------|------------|
| Student | +5% | Yes (at 40% effectiveness) | 60 |
| Standard | +10% | Yes (at 50% effectiveness) | 100 |
| Professional | +20% | Yes (at 70% effectiveness) | 200 |
| Masterwork | +35% | Yes (at 90% effectiveness) | 350 |

### Climbing Gear

| Grade | Climbing Speed | Surface Requirement | Durability |
|-------|---------------|--------------------|------------|
| Student | +20% | Basic surfaces only | 80 |
| Standard | +40% | Most surfaces | 120 |
| Professional | +60% | Challenging surfaces | 200 |
| Masterwork | +100% | Any surface including glass walls | 300 |

## Battery Tools

Flashlight, Radio, Camera, and Scanner use batteries separately from tool durability:

| Grade | Battery Capacity | Recharge Time | Battery Item |
|-------|-----------------|--------------|-------------|
| Student | 1 hour (flashlight) / 2 hours (radio) / 4 hours (camera) / 4 hours (scanner) | 30 minutes | `item.battery.small` |
| Standard | 3 hours / 6 hours / 8 hours / 8 hours | 20 minutes | `item.battery.standard` |
| Professional | 8 hours / 16 hours / 16 hours / 16 hours | 10 minutes | `item.battery.professional` |
| Masterwork | 24 hours / 24 hours / 24 hours / 24 hours | 5 minutes | `item.battery.masterwork` |

Battery items stack (like consumables) and can be swapped without affecting tool durability.

## Requirements

- **FR-001**: Ten tool types function with correct primary and secondary effects. Rows: `GAME-ASSET-EQUIPMENT-TOOLS-R001`, `GAME-ASSET-EQUIPMENT-TOOLS-R002`.
- **FR-002**: Four tool grades provide escalating effectiveness and durability. Rows: `GAME-ASSET-EQUIPMENT-TOOLS-R003`, `GAME-ASSET-EQUIPMENT-TOOLS-R004`.
- **FR-003**: Tool durability degrades with use and tools can be repaired. Rows: `GAME-ASSET-EQUIPMENT-TOOLS-R005`, `GAME-ASSET-EQUIPMENT-TOOLS-R006`.
- **FR-004**: Battery-powered tools have separate battery items. Rows: `GAME-ASSET-EQUIPMENT-TOOLS-R007`, `GAME-ASSET-EQUIPMENT-TOOLS-R008`.
- **FR-005**: Professional and masterwork tools outperform student tools measurably. Rows: `GAME-ASSET-EQUIPMENT-TOOLS-R009`, `GAME-ASSET-EQUIPMENT-TOOLS-R010`.
- **FR-006**: Tools can occupy inventory slots and quick slots. Rows: `GAME-ASSET-EQUIPMENT-TOOLS-R011`, `GAME-ASSET-EQUIPMENT-TOOLS-R012`.
- **FR-007**: Multi-tool provides general task bonuses and can perform any tool task. Rows: `GAME-ASSET-EQUIPMENT-TOOLS-R013`, `GAME-ASSET-EQUIPMENT-TOOLS-R014`.
- **FR-008**: Climbing gear enables climbing on surfaces determined by grade. Rows: `GAME-ASSET-EQUIPMENT-TOOLS-R015`, `GAME-ASSET-EQUIPMENT-TOOLS-R016`.

## Success Criteria

- **SC-001**: All tool types provide correct effects at all four grade levels. Rows: `GAME-ASSET-EQUIPMENT-TOOLS-R003.1`.
- **SC-002**: Durability and repair mechanics function without edge-case failures. Rows: `GAME-ASSET-EQUIPMENT-TOOLS-R005.1`.

## Data model

### Tool definition (`data/equipment/tools/{id}.json`)

```json
{
  "id": "tool.lockpick.professional",
  "version": 1,
  "type": "lockpick",
  "name": "Professional Lockpick Set",
  "grade": "professional",
  "rarity": "uncommon",
  "value": 250,
  "itemWeight": 0.8,
  "baseDurability": 200,
  "currentDurability": 200,
  "isBatteryPowered": false,
  "effects": {
    "lockpickingChance": 0.35,
    "durabilityPerPick": 0.5,
    "pickTime": 1.5
  },
  "glbPath": "assets/equipment/tools/lockpick_professional.glb",
  "iconPath": "assets/ui/icons/tool_lockpick_professional.png"
}
```

### Tool state with battery (`data/inventory/tool-state.json`)

```json
{
  "toolId": "tool.flashlight.professional",
  "currentDurability": 180,
  "battery": {
    "batteryId": "item.battery.professional",
    "chargePercent": 75,
    "maxHours": 8
  },
  "lastUsed": "2026-11-29T12:00:00Z"
}
```

## Blender integration for devs

When a game dev wants to create a tool model:

1. **New model**: Use `blender_generate_3d` with a prompt like "low-poly professional lockpick set, metal, machined detail, leather case".
2. **Palette compliance**: The model must use kit palette colors for metal parts.
3. **Grade variants**: Visual differences between grades (student = rough/scratched, professional = clean/machined, masterwork = polished/engraved).
4. **Poly budget**:
   - Small tools (lockpick, multi-tool): 500 tris
   - Medium tools (repair kit, med kit): 800 tris
   - Large tools (crowbar, flashlight): 1000 tris
   - Complex tools (scanner, camera, radio): 1200 tris
   - Climbing gear: 1500 tris
5. **Register**: Add to `data/equipment/tools/options.json` with type, grade, and effect values.

```json
// data/equipment/tools/options.json
{
  "types": [
    "repair-kit", "lockpick", "crowbar", "flashlight", "radio",
    "med-kit", "camera", "scanner", "multi-tool", "climbing-gear"
  ],
  "grades": [
    { "name": "student", "effectiveness": 0.60, "durabilityMultiplier": 1.0, "priceMultiplier": 0.5 },
    { "name": "standard", "effectiveness": 1.0, "durabilityMultiplier": 1.0, "priceMultiplier": 1.0 },
    { "name": "professional", "effectiveness": 1.30, "durabilityMultiplier": 2.0, "priceMultiplier": 2.5 },
    { "name": "masterwork", "effectiveness": 1.60, "durabilityMultiplier": 3.0, "priceMultiplier": 5.0 }
  ]
}
```

## Asset inventory (to be created)

| # | Asset ID | Type | Grade | Format | Poly Budget | Rarity |
|---|----------|------|-------|--------|-------------|--------|
| 1 | `tool.repair-kit.student` | repair-kit | student | GLB | 800 | common (x2) |
| 2 | `tool.repair-kit.standard` | repair-kit | standard | GLB | 800 | uncommon (x3) |
| 3 | `tool.repair-kit.professional` | repair-kit | professional | GLB | 800 | rare (x2) |
| 4 | `tool.repair-kit.masterwork` | repair-kit | masterwork | GLB | 800 | legendary (x1) |
| 5 | `tool.lockpick.student` | lockpick | student | GLB | 500 | common (x3) |
| 6 | `tool.lockpick.standard` | lockpick | standard | GLB | 500 | uncommon (x4) |
| 7 | `tool.lockpick.professional` | lockpick | professional | GLB | 500 | rare (x3) |
| 8 | `tool.lockpick.masterwork` | lockpick | masterwork | GLB | 500 | legendary (x1) |
| 9 | `tool.crowbar.standard` | crowbar | standard | GLB | 1000 | common (x5) |
| 10 | `tool.crowbar.professional` | crowbar | professional | GLB | 1000 | uncommon (x3) |
| 11 | `tool.flashlight.student` | flashlight | student | GLB | 1000 | common (x3) |
| 12 | `tool.flashlight.standard` | flashlight | standard | GLB | 1000 | uncommon (x3) |
| 13 | `tool.flashlight.professional` | flashlight | professional | GLB | 1000 | rare (x2) |
| 14 | `tool.flashlight.masterwork` | flashlight | masterwork | GLB | 1000 | legendary (x1) |
| 15 | `tool.radio.student` | radio | student | GLB | 1200 | common (x2) |
| 16 | `tool.radio.standard` | radio | standard | GLB | 1200 | uncommon (x2) |
| 17 | `tool.radio.professional` | radio | professional | GLB | 1200 | rare (x2) |
| 18 | `tool.radio.masterwork` | radio | masterwork | GLB | 1200 | legendary (x1) |
| 19 | `tool.med-kit.student` | med-kit | student | GLB | 800 | common (x5) |
| 20 | `tool.med-kit.standard` | med-kit | standard | GLB | 800 | uncommon (x4) |
| 21 | `tool.med-kit.professional` | med-kit | professional | GLB | 800 | rare (x3) |
| 22 | `tool.med-kit.masterwork` | med-kit | masterwork | GLB | 800 | legendary (x1) |
| 23 | `tool.camera.student` | camera | student | GLB | 1200 | common (x2) |
| 24 | `tool.camera.standard` | camera | standard | GLB | 1200 | uncommon (x2) |
| 25 | `tool.camera.professional` | camera | professional | GLB | 1200 | rare (x2) |
| 26 | `tool.camera.masterwork` | camera | masterwork | GLB | 1200 | legendary (x1) |
| 27 | `tool.scanner.student` | scanner | student | GLB | 1200 | uncommon (x2) |
| 28 | `tool.scanner.standard` | scanner | standard | GLB | 1200 | uncommon (x3) |
| 29 | `tool.scanner.professional` | scanner | professional | GLB | 1200 | rare (x2) |
| 30 | `tool.scanner.masterwork` | scanner | masterwork | GLB | 1200 | legendary (x1) |
| 31 | `tool.multi-tool.student` | multi-tool | student | GLB | 500 | common (x4) |
| 32 | `tool.multi-tool.standard` | multi-tool | standard | GLB | 500 | uncommon (x3) |
| 33 | `tool.multi-tool.professional` | multi-tool | professional | GLB | 500 | rare (x3) |
| 34 | `tool.multi-tool.masterwork` | multi-tool | masterwork | GLB | 500 | legendary (x1) |
| 35 | `tool.climbing-gear.student` | climbing-gear | student | GLB | 1500 | uncommon (x1) |
| 36 | `tool.climbing-gear.standard` | climbing-gear | standard | GLB | 1500 | uncommon (x2) |
| 37 | `tool.climbing-gear.professional` | climbing-gear | professional | GLB | 1500 | rare (x2) |
| 38 | `tool.climbing-gear.masterwork` | climbing-gear | masterwork | GLB | 1500 | legendary (x1) |

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-ASSET-EQUIPMENT-TOOLS-R001, GAME-ASSET-EQUIPMENT-TOOLS-R002 | Tool types | T-3001 | |
| FR-002 | GAME-ASSET-EQUIPMENT-TOOLS-R003, GAME-ASSET-EQUIPMENT-TOOLS-R004 | Tool grades | T-3002 | |
| FR-003 | GAME-ASSET-EQUIPMENT-TOOLS-R005, GAME-ASSET-EQUIPMENT-TOOLS-R006 | Durability | T-3003 | |
| FR-004 | GAME-ASSET-EQUIPMENT-TOOLS-R007, GAME-ASSET-EQUIPMENT-TOOLS-R008 | Battery tools | T-3004 | |
| FR-005 | GAME-ASSET-EQUIPMENT-TOOLS-R009, GAME-ASSET-EQUIPMENT-TOOLS-R010 | Grade comparison | T-3005 | |
| FR-006 | GAME-ASSET-EQUIPMENT-TOOLS-R011, GAME-ASSET-EQUIPMENT-TOOLS-R012 | Inventory integration | T-3006 | |
| FR-007 | GAME-ASSET-EQUIPMENT-TOOLS-R013, GAME-ASSET-EQUIPMENT-TOOLS-R014 | Multi-tool | T-3007 | |
| FR-008 | GAME-ASSET-EQUIPMENT-TOOLS-R015, GAME-ASSET-EQUIPMENT-TOOLS-R016 | Climbing gear | T-3008 | |

A question that blocks a row carries the marker `[NEEDS CLARIFICATION: <question>]` in this file.
