# GAME-ASSET-EQUIPMENT-BACKPACKS — Backpack inventory system, slot grid, and quick slots

Owner: arbora-city.
Cross-repo IDs: `GAME-ASSET-INVENTORY` (inventory system), `GAME-ASSET-EQUIPMENT` (equipment base).
Public provenance: this specification.

## Outcome

Every backpack type in the game provides a configurable inventory grid with slot-based item placement, weight capacity limits, and damage resistance. Players carry 1 active backpack at a time with up to 4 quick slots for instant weapon/tool access without opening the inventory UI. Backpacks degrade over time from combat, environment, and wear — a broken backpack becomes unusable.

## User Scenarios & Testing

### User Story 1 — Player equips a backpack and accesses inventory (Priority: P1)

A player picks up a backpack and opens their inventory to manage items.

**Acceptance Scenarios**:

1. **Given** the player has no backpack equipped, **When** the player picks up a medium backpack, **Then** the inventory grid expands to 18 slots and the player can place items into it.
2. **Given** a backpack is equipped, **When** the player opens inventory, **Then** the full grid shows with all items, capacity bar, and weight display.
3. **Given** a backpack is at 0% durability, **When** the player tries to open inventory, **Then** the backpack is unusable and the player must repair or replace it.

### User Story 2 — Player manages items across slots (Priority: P1)

A player sorts and organizes items within their backpack.

**Acceptance Scenarios**:

1. **Given** an inventory with 18 slots, **When** the player places a stackable item, **Then** the item fills available stack space before using a new slot.
2. **Given** a slot with a non-stackable item, **When** the player picks it up, **Then** the item goes to a temporary hold area until placed in an empty slot.
3. **Given** weight capacity is near limit, **When** the player attempts to pick up a heavy item, **Then** the item cannot be picked up if it exceeds remaining capacity.

### User Story 3 — Player uses quick slots (Priority: P1)

A player equips weapons and tools in quick-access slots.

**Acceptance Scenarios**:

1. **Given** the player has 4 quick slots available, **When** the player assigns a weapon to quick slot 1, **Then** pressing the corresponding key (Q/TAB/1/2) instantly equips that item without opening inventory.
2. **Given** a quick slot has an item, **When** the player picks up a different item, **Then** the player can swap the new item into a quick slot by dragging.
3. **Given** a backpack is unequipped, **When** the player opens inventory, **Then** quick slots persist independently and are not affected.

### User Story 4 — Backpack takes damage and degrades (Priority: P2)

A backpack degrades from use and can be repaired.

**Acceptance Scenarios**:

1. **Given** a backpack at 100% durability, **When** the player survives a fire fight near the backpack, **Then** the backpack takes damage and shows visual wear on the model.
2. **Given** a backpack at 25% durability, **When** the player uses a repair kit, **Then** the backpack durability increases and the visual wear decreases.
3. **Given** a backpack at 0% durability, **When** the player opens inventory, **Then** the backpack is locked and cannot store items until repaired.

## Backpack Types

| Type | Slots | Weight Capacity (kg) | Base Durability | Damage Resistance | Special Pockets | Item ID Pattern |
|------|-------|----------------------|-----------------|-------------------|-----------------|-----------------|
| Small | 9 | 30 | 100 | Low | None | `backpack.small.*` |
| Medium | 18 | 50 | 150 | Medium | 1 x compartment | `backpack.medium.*` |
| Large | 27 | 75 | 200 | High | 2 x compartment, 1 x waterproof | `backpack.large.*` |
| Duffel | 36 | 100 | 250 | Medium | 3 x compartment | `backpack.duffel.*` |
| Tactical | 45 | 60 | 300 | Very High | 3 x magazine pouch, 2 x compartment, 1 x waterproof, 1 x MOLLE grid | `backpack.tactical.*` |

### Backpack Feature Details

- **Weight Capacity**: Maximum total weight of items the backpack can carry. Exceeding capacity imposes a movement speed penalty equal to `((currentWeight - capacity) / capacity) * 0.5` (up to 50% slowdown).
- **Base Durability**: Health of the backpack. Reaches 0 when destroyed.
- **Damage Resistance**: Multiplier against damage from explosions, bullets, and environmental hazards.
  - Low: `0.10` (10% damage absorbed)
  - Medium: `0.25` (25% damage absorbed)
  - High: `0.40` (40% damage absorbed)
  - Very High: `0.60` (60% damage absorbed)
- **Special Pockets**: Contained item slots that have unique behaviors (e.g., waterproof keeps contents dry, magazine pouches allow faster ammo reloads, MOLLE grid supports attaching external gear).

## Inventory Grid

### Slot Structure

Each slot holds one item entry. The grid is organized as a rectangular layout that the UI renders:

```
Grid layout examples:

Small (3x3):
[ 0 ][ 1 ][ 2 ]
[ 3 ][ 4 ][ 5 ]
[ 6 ][ 7 ][ 8 ]

Medium (3x6):
[ 0 ][ 1 ][ 2 ][ 3 ][ 4 ][ 5 ]
[ 6 ][ 7 ][ 8 ][ 9 ][10 ][11 ]
[12 ][13 ][14 ][15 ][16 ][17 ]

Large (3x9):
[ 0 ][ 1 ][ 2 ][ 3 ][ 4 ][ 5 ][ 6 ][ 7 ][ 8 ]
[ 9 ][10 ][11 ][12 ][13 ][14 ][15 ][16 ][17 ]
[18 ][19 ][20 ][21 ][22 ][23 ][24 ][25 ][26 ]

Duffel (4x9):
[ 0 ][ 1 ][ 2 ][ 3 ][ 4 ][ 5 ][ 6 ][ 7 ][ 8 ]
[ 9 ][10 ][11 ][12 ][13 ][14 ][15 ][16 ][17 ]
[18 ][19 ][20 ][21 ][22 ][23 ][24 ][25 ][26 ]
[27 ][28 ][29 ][30 ][31 ][32 ][33 ][34 ][35 ]

Tactical (5x9):
[ 0 ][ 1 ][ 2 ][ 3 ][ 4 ][ 5 ][ 6 ][ 7 ][ 8 ]
[ 9 ][10 ][11 ][12 ][13 ][14 ][15 ][16 ][17 ]
[18 ][19 ][20 ][21 ][22 ][23 ][24 ][25 ][26 ]
[27 ][28 ][29 ][30 ][31 ][32 ][33 ][34 ][35 ]
[36 ][37 ][38 ][39 ][40 ][41 ][42 ][43 ][44 ]
```

### Stacking Rules

| Item Type | Max Stack | Stacking Behavior |
|-----------|-----------|-------------------|
| Ammo | 50 | Stacks with identical ammo type, caliber, and variant |
| Meds (common) | 25 | Stacks with identical medical item and rarity |
| Meds (rare+) | 10 | Stacks with identical medical item and rarity |
| Food | 25 | Stacks with identical food item |
| Drinks | 25 | Stacks with identical drink item |
| Consumables | 10 | Stacks with identical consumable and rarity |
| Tools | 1 | Non-stackable (each tool is unique) |
| Weapons | 1 | Non-stackable |
| Attachments | 1 | Non-stackable |
| Keys / Quest items | 1 | Non-stackable |
| Crafting materials | 99 | Stacks with identical material type |

**Stacking algorithm**: When an item is placed in the inventory, the system searches existing slots for compatible items. If a compatible slot exists with room, the item is added there. Otherwise, the item uses the first available empty slot. If no empty slot exists, the item cannot be picked up (or is dropped at the source).

### Item Size

Most items occupy 1 slot. Some items occupy 2x1 or 2x2 areas:

| Size | Slots Used | Examples |
|------|-----------|----------|
| 1x1 | 1 slot | Ammo, food, small tools |
| 2x1 | 2 slots | Shotguns, rifles, crowbars |
| 1x2 | 2 slots | Med kits, radios |
| 2x2 | 4 slots | Large weapon cases, camping gear |

The inventory grid system must check that all required cells are empty and contiguous before allowing placement.

## Quick Slots

| Quick Slot | Default Type | Key Bind | Max Items |
|------------|-------------|----------|-----------|
| 1 | Weapon | `1` or `Q` | 1 |
| 2 | Weapon | `2` or `Tab` | 1 |
| 3 | Tool | `3` or `Tab` | 1 |
| 4 | Tool | `4` or `E` | 1 |

- Quick slots are independent of the backpack inventory and remain active even when no backpack is equipped.
- Items in quick slots do not consume backpack slots.
- Quick slot items retain their own durability and properties.
- When a quick slot item reaches 0% durability, it becomes unusable but stays in the slot until manually removed.
- The player can assign any equippable item to any quick slot via drag-and-drop in the inventory UI.

## Durability System

Backpack durability decreases from:

| Source | Damage per Event |
|--------|-----------------|
| Combat (nearby explosion) | 10–30 |
| Combat (direct bullet hit) | 15–25 |
| Environmental (fire) | 5 per second |
| Wear (walking, running) | 0.01 per minute |
| Repair kit use | +20 to +50 (depending on kit grade) |
| Repair bench use | +25 to +100 (depending on bench quality) |

A backpack at 0% durability is destroyed and removed from the inventory. Items inside are ejected onto the ground at the player's last position.

## Requirements

- **FR-001**: Player can equip one backpack at a time. Rows: `GAME-ASSET-EQUIPMENT-BACKPACKS-R001`, `GAME-ASSET-EQUIPMENT-BACKPACKS-R002`.
- **FR-002**: Backpack provides the correct number of inventory slots per type. Rows: `GAME-ASSET-EQUIPMENT-BACKPACKS-R003`, `GAME-ASSET-EQUIPMENT-BACKPACKS-R004`.
- **FR-003**: Stacking rules are enforced correctly. Rows: `GAME-ASSET-EQUIPMENT-BACKPACKS-R005`, `GAME-ASSET-EQUIPMENT-BACKPACKS-R006`.
- **FR-004**: Weight capacity is tracked and imposes movement penalties when exceeded. Rows: `GAME-ASSET-EQUIPMENT-BACKPACKS-R007`, `GAME-ASSET-EQUIPMENT-BACKPACKS-R008`.
- **FR-005**: Four quick slots provide instant weapon/tool access. Rows: `GAME-ASSET-EQUIPMENT-BACKPACKS-R009`, `GAME-ASSET-EQUIPMENT-BACKPACKS-R010`.
- **FR-006**: Backpack durability degrades from use and can be repaired. Rows: `GAME-ASSET-EQUIPMENT-BACKPACKS-R011`, `GAME-ASSET-EQUIPMENT-BACKPACKS-R012`.
- **FR-007**: Backpack damage resistance reduces incoming damage. Rows: `GAME-ASSET-EQUIPMENT-BACKPACKS-R013`, `GAME-ASSET-EQUIPMENT-BACKPACKS-R014`.
- **FR-008**: Items are ejected when a backpack is destroyed. Rows: `GAME-ASSET-EQUIPMENT-BACKPACKS-R015`, `GAME-ASSET-EQUIPMENT-BACKPACKS-R016`.
- **FR-009**: Large items (2x1, 2x2) require contiguous empty space in the grid. Rows: `GAME-ASSET-EQUIPMENT-BACKPACKS-R017`, `GAME-ASSET-EQUIPMENT-BACKPACKS-R018`.
- **FR-010**: Special pockets provide documented bonuses (waterproof, magazine pouches, MOLLE). Rows: `GAME-ASSET-EQUIPMENT-BACKPACKS-R019`, `GAME-ASSET-EQUIPMENT-BACKPACKS-R020`.

## Success Criteria

- **SC-001**: All five backpack types provide correct slot counts, weight capacities, and durability values. Rows: `GAME-ASSET-EQUIPMENT-BACKPACKS-R003.1`.
- **SC-002**: Stacking and weight mechanics function without overflow or logic errors. Rows: `GAME-ASSET-EQUIPMENT-BACKPACKS-R005.1`.

## Data model

### Backpack definition (`data/equipment/backpacks/{id}.json`)

```json
{
  "id": "backpack.tactical.milspec",
  "version": 1,
  "type": "tactical",
  "name": "Milspec Tactical Pack",
  "slots": 45,
  "weightCapacity": 60,
  "baseDurability": 300,
  "currentDurability": 300,
  "damageResistance": 0.60,
  "specialPockets": [
    { "type": "magazine-pouch", "count": 3, "bonus": "reducedReloadTime" },
    { "type": "compartment", "count": 2, "bonus": "itemProtection" },
    { "type": "waterproof", "count": 1, "bonus": "moistureProtection" },
    { "type": "molle", "count": 1, "bonus": "externalAttachment" }
  ],
  "itemWeight": 4.5,
  "rarity": "rare",
  "value": 850,
  "glbPath": "assets/equipment/backpacks/tactical_milspec.glb",
  "iconPath": "assets/ui/icons/backpack_tactical_rare.png"
}
```

### Inventory slot state (`data/inventory/slots.json`)

```json
{
  "backpackId": "backpack.tactical.milspec",
  "quickSlots": [
    { "slot": 1, "item": "weapon.rifle.assault.m4", "equipped": true },
    { "slot": 2, "item": null, "equipped": false },
    { "slot": 3, "item": "tool.multi-tool.pro", "equipped": true },
    { "slot": 4, "item": null, "equipped": false }
  ],
  "gridSlots": [
    { "x": 0, "y": 0, "item": "ammo.556mm.x30", "stackSize": 30, "stackMax": 50 },
    { "x": 1, "y": 0, "item": null, "stackSize": 0, "stackMax": 0 },
    { "x": 2, "y": 0, "item": null, "stackSize": 0, "stackMax": 0 },
    ...
  ],
  "currentWeight": 12.5,
  "lastSaved": "2026-11-29T12:00:00Z"
}
```

## Blender integration for devs

When a game dev wants to create or modify a backpack model:

1. **New model**: Use `blender_generate_3d` with a prompt like "low-poly tactical backpack, olive drab, MOLLE webbing, realistic buckles".
2. **Palette compliance**: The model must use kit palette colors for the base material.
3. **Attachment variants**: Special pockets (MOLLE, pouches) should use separate mesh objects that can be toggled.
4. **Damage states**: Export 3 LODs — full durability, damaged (scratches, worn fabric), destroyed (torn, missing sections).
5. **Poly budget**:
   - Small: 1500 tris
   - Medium: 2000 tris
   - Large: 2500 tris
   - Duffel: 3000 tris
   - Tactical: 3500 tris
6. **Register**: Add to `data/equipment/backpacks/options.json` with valid type, slot count, and weight capacity.

```json
// data/equipment/backpacks/options.json
{
  "types": [
    { "type": "small", "slots": 9, "weightCapacity": 30, "baseDurability": 100, "damageResistance": 0.10 },
    { "type": "medium", "slots": 18, "weightCapacity": 50, "baseDurability": 150, "damageResistance": 0.25 },
    { "type": "large", "slots": 27, "weightCapacity": 75, "baseDurability": 200, "damageResistance": 0.40 },
    { "type": "duffel", "slots": 36, "weightCapacity": 100, "baseDurability": 250, "damageResistance": 0.25 },
    { "type": "tactical", "slots": 45, "weightCapacity": 60, "baseDurability": 300, "damageResistance": 0.60 }
  ]
}
```

## Asset inventory (to be created)

| # | Asset ID | Type | Format | Poly Budget | Rarity Count |
|---|----------|------|--------|-------------|--------------|
| 1 | `backpack.small.basic` | small | GLB | 1500 | common (x3) |
| 2 | `backpack.small.city` | small | GLB | 1500 | uncommon (x2) |
| 3 | `backpack.small.midnight` | small | GLB | 1500 | rare (x1) |
| 4 | `backpack.medium.basic` | medium | GLB | 2000 | common (x4) |
| 5 | `backpack.medium.tan` | medium | GLB | 2000 | uncommon (x3) |
| 6 | `backpack.medium.camo` | medium | GLB | 2000 | rare (x2) |
| 7 | `backpack.medium.winter` | medium | GLB | 2000 | legendary (x1) |
| 8 | `backpack.large.basic` | large | GLB | 2500 | uncommon (x3) |
| 9 | `backpack.large.military` | large | GLB | 2500 | rare (x2) |
| 10 | `backpack.large.alpine` | large | GLB | 2500 | legendary (x1) |
| 11 | `backpack.duffel.basic` | duffel | GLB | 3000 | common (x2) |
| 12 | `backpack.duffel.gym` | duffel | GLB | 3000 | uncommon (x2) |
| 13 | `backpack.duffel.military` | duffel | GLB | 3000 | rare (x1) |
| 14 | `backpack.tactical.milspec` | tactical | GLB | 3500 | rare (x3) |
| 15 | `backpack.tactical.special-ops` | tactical | GLB | 3500 | legendary (x1) |
| 16 | `backpack.tactical.recon` | tactical | GLB | 3500 | legendary (x1) |

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-ASSET-EQUIPMENT-BACKPACKS-R001, GAME-ASSET-EQUIPMENT-BACKPACKS-R002 | Backpack equip | T-1001 | |
| FR-002 | GAME-ASSET-EQUIPMENT-BACKPACKS-R003, GAME-ASSET-EQUIPMENT-BACKPACKS-R004 | Slot counts | T-1002 | |
| FR-003 | GAME-ASSET-EQUIPMENT-BACKPACKS-R005, GAME-ASSET-EQUIPMENT-BACKPACKS-R006 | Stacking rules | T-1003 | |
| FR-004 | GAME-ASSET-EQUIPMENT-BACKPACKS-R007, GAME-ASSET-EQUIPMENT-BACKPACKS-R008 | Weight capacity | T-1004 | |
| FR-005 | GAME-ASSET-EQUIPMENT-BACKPACKS-R009, GAME-ASSET-EQUIPMENT-BACKPACKS-R010 | Quick slots | T-1005 | |
| FR-006 | GAME-ASSET-EQUIPMENT-BACKPACKS-R011, GAME-ASSET-EQUIPMENT-BACKPACKS-R012 | Durability | T-1006 | |
| FR-007 | GAME-ASSET-EQUIPMENT-BACKPACKS-R013, GAME-ASSET-EQUIPMENT-BACKPACKS-R014 | Damage resistance | T-1007 | |
| FR-008 | GAME-ASSET-EQUIPMENT-BACKPACKS-R015, GAME-ASSET-EQUIPMENT-BACKPACKS-R016 | Item ejection | T-1008 | |
| FR-009 | GAME-ASSET-EQUIPMENT-BACKPACKS-R017, GAME-ASSET-EQUIPMENT-BACKPACKS-R018 | Large items | T-1009 | |
| FR-010 | GAME-ASSET-EQUIPMENT-BACKPACKS-R019, GAME-ASSET-EQUIPMENT-BACKPACKS-R020 | Special pockets | T-1010 | |

A question that blocks a row carries the marker `[NEEDS CLARIFICATION: <question>]` in this file.
