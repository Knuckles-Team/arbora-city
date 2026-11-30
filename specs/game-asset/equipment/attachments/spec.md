# GAME-ASSET-EQUIPMENT-ATTACHMENTS — Weapon attachment system, compatibility, and stat effects

Owner: arbora-city.
Cross-repo IDs: `GAME-ASSET-WEAPONS` (weapon system), `GAME-ASSET-EQUIPMENT` (equipment base).
Public provenance: this specification.

## Outcome

Every weapon in the game can accept a set of attachments based on compatibility rules. Attachments modify weapon stats (accuracy, range, recoil, fire-rate, magazine-size) and are tiered by rarity with stat variations. Each attachment type has defined compatibility with weapon types, and a weapon can typically accept one attachment per slot simultaneously.

## User Scenarios & Testing

### User Story 1 — Player attaches a sight to a weapon (Priority: P1)

A player modifies a weapon by adding a sight attachment.

**Acceptance Scenarios**:

1. **Given** a rifle with no sight, **When** the player attaches a red-dot sight, **Then** the accuracy stat increases by +15 and the weapon model shows the sight.
2. **Given** a pistol with an iron sight, **When** the player replaces it with a holographic sight, **Then** the accuracy stat changes from +5 to +20.
3. **Given** a shotgun that cannot accept a telescopic sight, **When** the player tries to attach it, **Then** the attachment is rejected with "incompatible attachment type" error.

### User Story 2 — Multiple attachments combine (Priority: P1)

A player equips multiple attachments simultaneously.

**Acceptance Scenarios**:

1. **Given** a rifle with a suppressor, red-dot sight, and extended magazine, **When** the player inspects the weapon, **Then** all three attachment effects are combined (range −10%, accuracy +15%, magazine-size +10).
2. **Given** conflicting attachments (e.g., two sights on one weapon), **When** the player tries to equip them, **Then** only one per slot type can be equipped at a time.

### User Story 3 — Attachment rarity affects stats (Priority: P2)

Higher rarity attachments provide better stat bonuses.

**Acceptance Scenarios**:

1. **Given** a common red-dot sight (+10 accuracy) and a rare red-dot sight (+15 accuracy), **When** the player compares them, **Then** the rare sight provides a 50% larger accuracy bonus.
2. **Given** a legendary suppressor, **When** attached to a weapon, **Then** it provides a larger range penalty reduction than a common suppressor.

### User Story 4 — Attachments visually modify the weapon (Priority: P2)

The 3D weapon model updates to show the attachment.

**Acceptance Scenarios**:

1. **Given** a weapon with a suppressed barrel, **When** the weapon is rendered, **Then** the barrel mesh extends with the suppressor shape visible.
2. **Given** a weapon with a laser attached, **When** the weapon is fired, **Then** the laser beam is visible from the weapon origin.

## Attachment Types

### Sights

| Attachment | ID Pattern | Compatible With | Accuracy | Range | Recoil | Fire-Rate | Magazine |
|------------|-----------|----------------|----------|-------|--------|-----------|----------|
| Iron sight | `attach.sight.iron` | All | Base | — | — | — | — |
| Red dot | `attach.sight.red-dot.*` | Pistol, Rifle, SMG, Shotgun | +10 to +20 | — | — | — | — |
| Holographic | `attach.sight.holographic.*` | Pistol, Rifle, SMG, Shotgun | +15 to +25 | — | — | — | — |
| Telescopic (3x) | `attach.sight.telescopic.3x.*` | Rifle, Sniper | +20 to +35 | +15% | +5 | −5% | — |
| Telescopic (6x) | `attach.sight.telescopic.6x.*` | Rifle, Sniper | +25 to +40 | +30% | +10 | −10% | — |
| Telescopic (10x) | `attach.sight.telescopic.10x.*` | Sniper only | +30 to +50 | +50% | +15 | −15% | — |

### Muzzles

| Attachment | ID Pattern | Compatible With | Accuracy | Range | Recoil | Fire-Rate | Magazine | Stealth |
|------------|-----------|----------------|----------|-------|--------|-----------|----------|---------|
| Flash hider | `attach.muzzle.flash-hider.*` | Pistol, Rifle, SMG, Shotgun, Sniper | +5 | +5% | −5% | — | — | +5 |
| Compensator | `attach.muzzle.compensator.*` | Pistol, Rifle, SMG, Shotgun, Sniper | +10 | — | −15% | — | — | — |
| Suppressor | `attach.muzzle.suppressor.*` | Pistol, Rifle, SMG, Shotgun, Sniper | −5 | −10% | −5% | — | — | +25 to +35 |

### Grips

| Attachment | ID Pattern | Compatible With | Accuracy | Recoil | Fire-Rate | Stability |
|------------|-----------|----------------|----------|--------|-----------|-----------|
| Vertical grip | `attach.grip.vertical.*` | Rifle, SMG, Shotgun, LMG | +5 | −15% | — | +10% |
| Angled grip | `attach.grip.angled.*` | Rifle, SMG, Shotgun, LMG | +5 | −10% | +5% | +5% |
| Thumb-hole | `attach.grip.thumb-hole.*` | Rifle, Shotgun | +10 | −20% | −5% | +15% |
| Foregrip | `attach.grip.foregrip.*` | Rifle, SMG, Shotgun, LMG | +3 | −10% | — | +8% |

### Barrels

| Attachment | ID Pattern | Compatible With | Accuracy | Range | Recoil | Fire-Rate | Stealth |
|------------|-----------|----------------|----------|-------|--------|-----------|---------|
| Extended barrel | `attach.barrel.extended.*` | Pistol, Rifle, SMG, Sniper | +5 | +20% | +5% | — | — |
| Short barrel | `attach.barrel.short.*` | Pistol, Rifle, SMG, Shotgun | −5 | −15% | −10% | +5% | — |
| Suppressor barrel | `attach.barrel.suppressor.*` | Pistol, Rifle, SMG, Shotgun, Sniper | −3 | −5% | −5% | — | +20 to +30 |

### Magazines

| Attachment | ID Pattern | Compatible With | Magazine-Size | Accuracy | Recoil | Reload |
|------------|-----------|----------------|--------------|----------|--------|--------|
| Extended mag | `attach.magazine.extended.*` | Pistol, Rifle, SMG, Shotgun, LMG | +30% | −3% | +3% | +10% slower |
| Drum mag | `attach.magazine.drum.*` | Rifle, SMG, Shotgun, LMG | +100% | −8% | +8% | +25% slower |
| Reduced mag | `attach.magazine.reduced.*` | Pistol, Rifle, SMG, Shotgun | −20% | +5% | −5% | +15% faster |

### Stocks

| Attachment | ID Pattern | Compatible With | Accuracy | Recoil | Stability |
|------------|-----------|----------------|----------|--------|-----------|
| Foldable stock | `attach.stock.foldable.*` | Rifle, SMG, Shotgun, Sniper | +3 | −10% | +5% |
| Telescopic stock | `attach.stock.telescopic.*` | Rifle, SMG, Shotgun, Sniper | +5 | −15% | +8% |
| Fixed stock | `attach.stock.fixed.*` | Rifle, Shotgun, Sniper | +10 | −20% | +15% |

### Lasers

| Attachment | ID Pattern | Compatible With | Accuracy | Stealth | Visibility |
|------------|-----------|----------------|----------|---------|------------|
| Aim laser (visible) | `attach.laser.aim.*` | Pistol, Rifle, SMG, Shotgun | +10 | −5 | Visible beam |
| Aim laser (IR) | `attach.laser.aim.ir.*` | Rifle, SMG | +15 | +10 | IR only (requires NV) |
| Night-vision laser | `attach.laser.nv.*` | Rifle, SMG | +20 | +15 | NV only (requires NV goggles) |

### Other

| Attachment | ID Pattern | Compatible With | Effect |
|------------|-----------|----------------|--------|
| Bipod | `attach.other.bipod.*` | Rifle, Sniper | +20 accuracy when prone, −10 movement speed |
| Weapon light | `attach.other.light.*` | Pistol, Rifle, SMG, Shotgun | +5m illumination, +5 accuracy in darkness |
| Hybrid foregrip | `attach.other.hybrid.*` | Rifle, LMG | Vertical grip + weapon light combo |
| Quick-draw holster | `attach.other.holster.*` | Pistol | +30% draw speed from holster |
| Bayonet | `attach.other.bayonet.*` | Rifle, Shotgun | Melee attack enabled, −5 accuracy |

## Attachment Compatibility Matrix

| Weapon Type | Sights | Muzzles | Grips | Barrels | Magazines | Stocks | Lasers | Other |
|-------------|--------|---------|-------|---------|-----------|--------|--------|-------|
| Pistol | ✓ | ✓ | ✗ | ✓ | ✓ | ✗ | ✓ | ✓ |
| Rifle | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Shotgun | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✗ | ✓ |
| SMG | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✗ |
| Sniper | ✓ | ✓ | ✗ | ✓ | ✗ | ✓ | ✓ | ✓ |
| LMG | ✗ | ✓ | ✓ | ✗ | ✓ | ✓ | ✗ | ✓ |
| Melee | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ |

### Compatibility Rules

- **One per slot**: A weapon can only have one attachment per slot type (e.g., one sight, one muzzle).
- **Weapon-specific**: Some attachments only work on specific weapon types (as shown in the matrix above).
- **Override**: When a new attachment is applied to an occupied slot, it replaces the existing one.
- **No attachments**: Melee weapons cannot accept any attachments.
- **Slot conflicts**: Bipod and weapon light both use the "other" slot — only one can be equipped.

## Attachment Effects Detail

### Accuracy

Measured as a percentage modifier on base accuracy:

| Effect | Impact | Example |
|--------|--------|---------|
| +5 to +10 | Minor improvement | Vertical grip, Angled grip |
| +10 to +15 | Moderate improvement | Red dot sight, Aim laser |
| +15 to +25 | Significant improvement | Holographic sight |
| +25 to +50 | Major improvement | Telescopic sights |
| −5 to −10 | Accuracy penalty | Suppressor muzzle |

### Range

Measured as a percentage modifier on effective range:

| Effect | Impact | Example |
|--------|--------|---------|
| +15% to +50% | Extended range | Extended barrel, High-power telescopic |
| −10% to −15% | Reduced range | Short barrel, Suppressor |

### Recoil

Measured as a percentage reduction in recoil:

| Effect | Impact | Example |
|--------|--------|---------|
| −5% | Minor reduction | Flash hider |
| −10% to −15% | Moderate reduction | Compensator, Vertical grip |
| −15% to −20% | Major reduction | Thumb-hole grip, Fixed stock |

### Fire-Rate

Measured as a percentage modifier on base fire-rate:

| Effect | Impact | Example |
|--------|--------|---------|
| +5% | Slight increase | Angled grip, Short barrel |
| −5% to −10% | Slight decrease | High-power telescopic |
| −10% to −15% | Moderate decrease | Large telescopic sights |

### Magazine Size

Measured as a percentage modifier on base magazine capacity:

| Effect | Impact | Example |
|--------|--------|---------|
| +30% | Extended capacity | Extended magazine |
| +100% | Massive capacity | Drum magazine |
| −20% | Reduced capacity | Reduced magazine |

## Rarity and Stat Variations

| Rarity | Accuracy Modifier | Range Modifier | Recoil Modifier | Range of Variation | Visual Indicator |
|--------|-----------------|----------------|-----------------|--------------------|-----------------|
| Common | 100% of base | 100% of base | 100% of base | ±0% | Grey border |
| Uncommon | 115% of base | 105% of base | 110% of base | ±2% | Green border |
| Rare | 130% of base | 110% of base | 120% of base | ±3% | Blue border |
| Legendary | 150% of base | 120% of base | 135% of base | ±5% | Orange border |

### Stat Variation Example

| Attachment | Rarity | Base Accuracy | Actual Accuracy |
|------------|--------|--------------|----------------|
| Red dot | Common | +10 | +10 |
| Red dot | Uncommon | +10 | +11 to +12 |
| Red dot | Rare | +10 | +13 to +15 |
| Red dot | Legendary | +10 | +14 to +17 |

### Rarity Requirements

| Rarity | Unlock Method | Price Multiplier |
|--------|--------------|-----------------|
| Common | Found in most vendors and loot | 1.0x |
| Uncommon | Specialized vendors, quest rewards | 1.8x |
| Rare | Faction vendors, boss drops | 3.0x |
| Legendary | Unique vendors, boss drops, crafting | 5.0x |

## Attachment Durability

Attachments degrade slowly through use and can be repaired:

| Wear Source | Damage per Event |
|-------------|-----------------|
| Firing (suppressor) | 0.01 per shot |
| Firing (compensator) | 0.005 per shot |
| Handling (general) | 0.001 per hour of carrying |
| Combat damage | 2–5 per nearby explosion |

At 0% durability, the attachment breaks and must be repaired or replaced. A broken attachment still appears on the weapon but provides no stat effect.

## Requirements

- **FR-001**: Eight attachment types function with correct stat modifications. Rows: `GAME-ASSET-EQUIPMENT-ATTACHMENTS-R001`, `GAME-ASSET-EQUIPMENT-ATTACHMENTS-R002`.
- **FR-002**: Attachment compatibility with weapon types is enforced. Rows: `GAME-ASSET-EQUIPMENT-ATTACHMENTS-R003`, `GAME-ASSET-EQUIPMENT-ATTACHMENTS-R004`.
- **FR-003**: One attachment per slot type per weapon is enforced. Rows: `GAME-ASSET-EQUIPMENT-ATTACHMENTS-R005`, `GAME-ASSET-EQUIPMENT-ATTACHMENTS-R006`.
- **FR-004**: Four rarity tiers provide escalating stat bonuses. Rows: `GAME-ASSET-EQUIPMENT-ATTACHMENTS-R007`, `GAME-ASSET-EQUIPMENT-ATTACHMENTS-R008`.
- **FR-005**: Attachments visually modify the weapon model. Rows: `GAME-ASSET-EQUIPMENT-ATTACHMENTS-R009`, `GAME-ASSET-EQUIPMENT-ATTACHMENTS-R010`.
- **FR-006**: Multiple attachments combine their effects correctly. Rows: `GAME-ASSET-EQUIPMENT-ATTACHMENTS-R011`, `GAME-ASSET-EQUIPMENT-ATTACHMENTS-R012`.
- **FR-007**: Laser attachments require line-of-sight and visibility rules. Rows: `GAME-ASSET-EQUIPMENT-ATTACHMENTS-R013`, `GAME-ASSET-EQUIPMENT-ATTACHMENTS-R014`.
- **FR-008**: Bipod effect is active only when the player is in prone position. Rows: `GAME-ASSET-EQUIPMENT-ATTACHMENTS-R015`, `GAME-ASSET-EQUIPMENT-ATTACHMENTS-R016`.
- **FR-009**: Attachment durability degrades with use and can be repaired. Rows: `GAME-ASSET-EQUIPMENT-ATTACHMENTS-R017`, `GAME-ASSET-EQUIPMENT-ATTACHMENTS-R018`.
- **FR-010**: Magazine attachments modify reload speed in addition to capacity. Rows: `GAME-ASSET-EQUIPMENT-ATTACHMENTS-R019`, `GAME-ASSET-EQUIPMENT-ATTACHMENTS-R020`.

## Success Criteria

- **SC-001**: All attachment types provide correct stat effects across all rarity tiers. Rows: `GAME-ASSET-EQUIPMENT-ATTACHMENTS-R001.1`.
- **SC-002**: Compatibility matrix prevents invalid attachment combinations without crashes. Rows: `GAME-ASSET-EQUIPMENT-ATTACHMENTS-R003.1`.

## Data model

### Attachment definition (`data/equipment/attachments/{id}.json`)

```json
{
  "id": "attach.sight.holographic.rare",
  "version": 1,
  "type": "sight",
  "subtype": "holographic",
  "name": "Rare Holographic Sight",
  "rarity": "rare",
  "value": 350,
  "itemWeight": 0.3,
  "compatibility": ["pistol", "rifle", "smg", "shotgun"],
  "slot": "sight",
  "effects": {
    "accuracy": 20,
    "accuracyVariation": 1.0,  // ±1.0 for rare
    "range": 0,
    "recoil": 0,
    "fireRate": 0,
    "magazineSize": 0
  },
  "requiresItem": null,
  "isBatteryPowered": false,
  "glbPath": "assets/equipment/attachments/sight_holographic_rare.glb",
  "iconPath": "assets/ui/icons/attach_sight_holographic_rare.png",
  "meshSlot": "sight_mount",
  "attachmentPoint": "sight_rail"
}
```

### Weapon attachment state (`data/weapon/attachments.json`)

```json
{
  "weaponId": "weapon.rifle.assault.m4",
  "currentAttachments": {
    "sight": { "attachmentId": "attach.sight.holographic.rare", "durability": 95 },
    "muzzle": { "attachmentId": "attach.muzzle.suppressor.standard", "durability": 80 },
    "grip": { "attachmentId": "attach.grip.vertical.uncommon", "durability": 100 },
    "barrel": null,
    "magazine": { "attachmentId": "attach.magazine.extended.common", "durability": 100 },
    "stock": { "attachmentId": "attach.stock.telescopic.standard", "durability": 100 },
    "laser": null,
    "other": null
  },
  "combinedEffects": {
    "accuracy": 15,   // 0 (base) + 20 (sight) − 3 (muzzle) + 5 (grip) + 3 (stock)
    "range": −10,     // 0 + 0 − 10 + 0 + 0 + 0
    "recoil": −25,    // 0 + 0 − 5 + (−15) + 0 + (−15) ... overlap calculation
    "fireRate": 0,
    "magazineSize": 30,
    "stealth": 25     // from suppressor
  }
}
```

## Blender integration for devs

When a game dev wants to create an attachment 3D model:

1. **New model**: Use `blender_generate_3d` with a prompt like "low-poly holographic sight, red lens, matte black body, standard mount".
2. **Palette compliance**: The model must use kit palette colors for the body material.
3. **Attachment points**: Each attachment must define its `meshSlot` (where on the weapon it attaches) and `attachmentPoint` (the named transform on the weapon mesh).
4. **Rarity variants**: Visual differences between rarities (common = basic finish, rare = anodized coating, legendary = custom engraving).
5. **Poly budget**:
   - Sights: 600 tris
   - Muzzles: 400 tris
   - Grips: 300 tris
   - Barrels: 500 tris
   - Magazines: 400 tris
   - Stocks: 800 tris
   - Lasers: 200 tris
   - Other: 300–600 tris
6. **Register**: Add to `data/equipment/attachments/options.json` with compatible weapon types, slot, and effect values.

```json
// data/equipment/attachments/options.json
{
  "attachmentTypes": {
    "sight": {
      "variants": ["iron", "red-dot", "holographic", "telescopic-3x", "telescopic-6x", "telescopic-10x"],
      "slot": "sight",
      "maxEquipped": 1,
      "compatibleWeapons": ["pistol", "rifle", "smg", "shotgun", "sniper"]
    },
    "muzzle": {
      "variants": ["flash-hider", "compensator", "suppressor"],
      "slot": "muzzle",
      "maxEquipped": 1,
      "compatibleWeapons": ["pistol", "rifle", "smg", "shotgun", "sniper"]
    },
    "grip": {
      "variants": ["vertical", "angled", "thumb-hole", "foregrip"],
      "slot": "grip",
      "maxEquipped": 1,
      "compatibleWeapons": ["rifle", "smg", "shotgun", "lmG"]
    },
    "barrel": {
      "variants": ["extended", "short", "suppressor"],
      "slot": "barrel",
      "maxEquipped": 1,
      "compatibleWeapons": ["pistol", "rifle", "smg", "shotgun", "sniper"]
    },
    "magazine": {
      "variants": ["extended", "drum", "reduced"],
      "slot": "magazine",
      "maxEquipped": 1,
      "compatibleWeapons": ["pistol", "rifle", "smg", "shotgun", "lmG"]
    },
    "stock": {
      "variants": ["foldable", "telescopic", "fixed"],
      "slot": "stock",
      "maxEquipped": 1,
      "compatibleWeapons": ["rifle", "smg", "shotgun", "sniper"]
    },
    "laser": {
      "variants": ["aim", "aim-ir", "night-vision"],
      "slot": "laser",
      "maxEquipped": 1,
      "compatibleWeapons": ["pistol", "rifle", "smg"]
    },
    "other": {
      "variants": ["bipod", "weapon-light", "hybrid-foregrip", "quick-draw-holster", "bayonet"],
      "slot": "other",
      "maxEquipped": 1,
      "compatibleWeapons": ["pistol", "rifle", "smg", "shotgun", "sniper", "lmG"]
    }
  },
  "rarity": [
    { "name": "common", "effectMultiplier": 1.0, "priceMultiplier": 1.0, "statVariation": 0 },
    { "name": "uncommon", "effectMultiplier": 1.15, "priceMultiplier": 1.8, "statVariation": 2 },
    { "name": "rare", "effectMultiplier": 1.30, "priceMultiplier": 3.0, "statVariation": 3 },
    { "name": "legendary", "effectMultiplier": 1.50, "priceMultiplier": 5.0, "statVariation": 5 }
  ]
}
```

## Asset inventory (to be created)

### Sights

| # | Asset ID | Subtype | Rarity | Format | Poly Budget |
|---|----------|---------|--------|--------|-------------|
| 1 | `attach.sight.iron.common` | iron | common | GLB | 400 |
| 2 | `attach.sight.red-dot.common` | red-dot | common | GLB | 600 |
| 3 | `attach.sight.red-dot.uncommon` | red-dot | uncommon | GLB | 600 |
| 4 | `attach.sight.holographic.common` | holographic | common | GLB | 700 |
| 5 | `attach.sight.holographic.uncommon` | holographic | uncommon | GLB | 700 |
| 6 | `attach.sight.holographic.rare` | holographic | rare | GLB | 700 |
| 7 | `attach.sight.telescopic.3x.common` | telescopic 3x | common | GLB | 800 |
| 8 | `attach.sight.telescopic.3x.uncommon` | telescopic 3x | uncommon | GLB | 800 |
| 9 | `attach.sight.telescopic.3x.rare` | telescopic 3x | rare | GLB | 800 |
| 10 | `attach.sight.telescopic.6x.common` | telescopic 6x | common | GLB | 900 |
| 11 | `attach.sight.telescopic.6x.rare` | telescopic 6x | rare | GLB | 900 |
| 12 | `attach.sight.telescopic.6x.legendary` | telescopic 6x | legendary | GLB | 900 |
| 13 | `attach.sight.telescopic.10x.rare` | telescopic 10x | rare | GLB | 1000 |
| 14 | `attach.sight.telescopic.10x.legendary` | telescopic 10x | legendary | GLB | 1000 |

### Muzzles

| # | Asset ID | Subtype | Rarity | Format | Poly Budget |
|---|----------|---------|--------|--------|-------------|
| 15 | `attach.muzzle.flash-hider.common` | flash-hider | common | GLB | 400 |
| 16 | `attach.muzzle.flash-hider.uncommon` | flash-hider | uncommon | GLB | 400 |
| 17 | `attach.muzzle.compensator.common` | compensator | common | GLB | 400 |
| 18 | `attach.muzzle.compensator.uncommon` | compensator | uncommon | GLB | 400 |
| 19 | `attach.muzzle.compensator.rare` | compensator | rare | GLB | 400 |
| 20 | `attach.muzzle.suppressor.common` | suppressor | common | GLB | 500 |
| 21 | `attach.muzzle.suppressor.uncommon` | suppressor | uncommon | GLB | 500 |
| 22 | `attach.muzzle.suppressor.rare` | suppressor | rare | GLB | 500 |
| 23 | `attach.muzzle.suppressor.legendary` | suppressor | legendary | GLB | 500 |

### Grips

| # | Asset ID | Subtype | Rarity | Format | Poly Budget |
|---|----------|---------|--------|--------|-------------|
| 24 | `attach.grip.vertical.common` | vertical | common | GLB | 300 |
| 25 | `attach.grip.vertical.uncommon` | vertical | uncommon | GLB | 300 |
| 26 | `attach.grip.angled.common` | angled | common | GLB | 300 |
| 27 | `attach.grip.angled.uncommon` | angled | uncommon | GLB | 300 |
| 28 | `attach.grip.thumb-hole.common` | thumb-hole | common | GLB | 400 |
| 29 | `attach.grip.thumb-hole.uncommon` | thumb-hole | uncommon | GLB | 400 |
| 30 | `attach.grip.thumb-hole.rare` | thumb-hole | rare | GLB | 400 |
| 31 | `attach.grip.foregrip.common` | foregrip | common | GLB | 300 |
| 32 | `attach.grip.foregrip.uncommon` | foregrip | uncommon | GLB | 300 |

### Barrels

| # | Asset ID | Subtype | Rarity | Format | Poly Budget |
|---|----------|---------|--------|--------|-------------|
| 33 | `attach.barrel.extended.common` | extended | common | GLB | 500 |
| 34 | `attach.barrel.extended.uncommon` | extended | uncommon | GLB | 500 |
| 35 | `attach.barrel.extended.rare` | extended | rare | GLB | 500 |
| 36 | `attach.barrel.short.common` | short | common | GLB | 400 |
| 37 | `attach.barrel.short.uncommon` | short | uncommon | GLB | 400 |
| 38 | `attach.barrel.suppressor.common` | suppressor | common | GLB | 500 |
| 39 | `attach.barrel.suppressor.uncommon` | suppressor | uncommon | GLB | 500 |
| 40 | `attach.barrel.suppressor.rare` | suppressor | rare | GLB | 500 |

### Magazines

| # | Asset ID | Subtype | Rarity | Format | Poly Budget |
|---|----------|---------|--------|--------|-------------|
| 41 | `attach.magazine.extended.common` | extended | common | GLB | 400 |
| 42 | `attach.magazine.extended.uncommon` | extended | uncommon | GLB | 400 |
| 43 | `attach.magazine.extended.rare` | extended | rare | GLB | 400 |
| 44 | `attach.magazine.drum.uncommon` | drum | uncommon | GLB | 600 |
| 45 | `attach.magazine.drum.rare` | drum | rare | GLB | 600 |
| 46 | `attach.magazine.reduced.common` | reduced | common | GLB | 300 |
| 47 | `attach.magazine.reduced.uncommon` | reduced | uncommon | GLB | 300 |

### Stocks

| # | Asset ID | Subtype | Rarity | Format | Poly Budget |
|---|----------|---------|--------|--------|-------------|
| 48 | `attach.stock.foldable.common` | foldable | common | GLB | 800 |
| 49 | `attach.stock.foldable.uncommon` | foldable | uncommon | GLB | 800 |
| 50 | `attach.stock.telescopic.common` | telescopic | common | GLB | 800 |
| 51 | `attach.stock.telescopic.uncommon` | telescopic | uncommon | GLB | 800 |
| 52 | `attach.stock.telescopic.rare` | telescopic | rare | GLB | 800 |
| 53 | `attach.stock.fixed.common` | fixed | common | GLB | 800 |
| 54 | `attach.stock.fixed.uncommon` | fixed | uncommon | GLB | 800 |
| 55 | `attach.stock.fixed.rare` | fixed | rare | GLB | 800 |

### Lasers

| # | Asset ID | Subtype | Rarity | Format | Poly Budget |
|---|----------|---------|--------|--------|-------------|
| 56 | `attach.laser.aim.common` | aim | common | GLB | 200 |
| 57 | `attach.laser.aim.uncommon` | aim | uncommon | GLB | 200 |
| 58 | `attach.laser.aim.rare` | aim | rare | GLB | 200 |
| 59 | `attach.laser.aim.ir.uncommon` | aim-ir | uncommon | GLB | 250 |
| 60 | `attach.laser.aim.ir.rare` | aim-ir | rare | GLB | 250 |
| 61 | `attach.laser.nv.rare` | night-vision | rare | GLB | 300 |
| 62 | `attach.laser.nv.legendary` | night-vision | legendary | GLB | 300 |

### Other

| # | Asset ID | Subtype | Rarity | Format | Poly Budget |
|---|----------|---------|--------|--------|-------------|
| 63 | `attach.other.bipod.common` | bipod | common | GLB | 600 |
| 64 | `attach.other.bipod.uncommon` | bipod | uncommon | GLB | 600 |
| 65 | `attach.other.bipod.rare` | bipod | rare | GLB | 600 |
| 66 | `attach.other.light.common` | weapon-light | common | GLB | 300 |
| 67 | `attach.other.light.uncommon` | weapon-light | uncommon | GLB | 300 |
| 68 | `attach.other.light.rare` | weapon-light | rare | GLB | 300 |
| 69 | `attach.other.hybrid.uncommon` | hybrid-foregrip | uncommon | GLB | 500 |
| 70 | `attach.other.hybrid.rare` | hybrid-foregrip | rare | GLB | 500 |
| 71 | `attach.other.holster.uncommon` | quick-draw-holster | uncommon | GLB | 400 |
| 72 | `attach.other.bayonet.common` | bayonet | common | GLB | 500 |
| 73 | `attach.other.bayonet.uncommon` | bayonet | uncommon | GLB | 500 |

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-ASSET-EQUIPMENT-ATTACHMENTS-R001, GAME-ASSET-EQUIPMENT-ATTACHMENTS-R002 | Attachment types | T-5001 | |
| FR-002 | GAME-ASSET-EQUIPMENT-ATTACHMENTS-R003, GAME-ASSET-EQUIPMENT-ATTACHMENTS-R004 | Compatibility | T-5002 | |
| FR-003 | GAME-ASSET-EQUIPMENT-ATTACHMENTS-R005, GAME-ASSET-EQUIPMENT-ATTACHMENTS-R006 | One-per-slot | T-5003 | |
| FR-004 | GAME-ASSET-EQUIPMENT-ATTACHMENTS-R007, GAME-ASSET-EQUIPMENT-ATTACHMENTS-R008 | Rarity scaling | T-5004 | |
| FR-005 | GAME-ASSET-EQUIPMENT-ATTACHMENTS-R009, GAME-ASSET-EQUIPMENT-ATTACHMENTS-R010 | Visual modification | T-5005 | |
| FR-006 | GAME-ASSET-EQUIPMENT-ATTACHMENTS-R011, GAME-ASSET-EQUIPMENT-ATTACHMENTS-R012 | Combined effects | T-5006 | |
| FR-007 | GAME-ASSET-EQUIPMENT-ATTACHMENTS-R013, GAME-ASSET-EQUIPMENT-ATTACHMENTS-R014 | Laser rules | T-5007 | |
| FR-008 | GAME-ASSET-EQUIPMENT-ATTACHMENTS-R015, GAME-ASSET-EQUIPMENT-ATTACHMENTS-R016 | Bipod rules | T-5008 | |
| FR-009 | GAME-ASSET-EQUIPMENT-ATTACHMENTS-R017, GAME-ASSET-EQUIPMENT-ATTACHMENTS-R018 | Attachment durability | T-5009 | |
| FR-010 | GAME-ASSET-EQUIPMENT-ATTACHMENTS-R019, GAME-ASSET-EQUIPMENT-ATTACHMENTS-R020 | Magazine effects | T-5010 | |

A question that blocks a row carries the marker `[NEEDS CLARIFICATION: <question>]` in this file.
