# GAME-ASSET-EQUIPMENT-CLOTHING — Clothing system, wear layers, and faction uniforms

Owner: arbora-city.
Cross-repo IDs: `GAME-ASSET-CHARACTER-CREATION` (character customization), `CITY-KIT-R001` (kit palette).
Public provenance: this specification.

## Outcome

Every piece of clothing in the game occupies a specific slot on the player's character model, provides defined modifiers (warmth, protection, stealth, comfort), and can be faction-branded with unique color palettes. The clothing system supports layered rendering so multiple visible pieces can be worn simultaneously without visual clipping. Clothing degrades over time and can be repaired.

## User Scenarios & Testing

### User Story 1 — Player changes clothing (Priority: P1)

A player opens the clothing screen and changes their outfit.

**Acceptance Scenarios**:

1. **Given** the player is wearing a t-shirt and jeans, **When** the player selects a jacket and boots from inventory, **Then** the character model updates to show the new upper-body and shoes while keeping the existing lower-body.
2. **Given** a new outfit is equipped, **When** the player enters combat, **Then** the clothing modifiers (stealth, warmth, protection) are applied immediately.
3. **Given** a faction uniform is equipped, **When** NPCs of that faction see the player, **Then** they react based on faction disposition toward the uniform's faction.

### User Story 2 — Clothing affects gameplay (Priority: P1)

Clothing provides measurable gameplay modifiers.

**Acceptance Scenarios**:

1. **Given** the player equips heavy winter gear, **When** the player enters a cold environment, **Then** the warmth modifier slows hypothermia progression.
2. **Given** the player equips dark stealth clothing, **When** the player crouches near enemies, **Then** the stealth modifier reduces detection range.
3. **Given** the player equips protective armor, **When** the player takes damage, **Then** the protection modifier reduces incoming damage.

### User Story 3 — Clothing degrades from use (Priority: P2)

Clothing wears down and can be repaired.

**Acceptance Scenarios**:

1. **Given** a jacket at 100% durability, **When** the player survives multiple firefights in it, **Then** the jacket shows visible wear (torn fabric, faded color).
2. **Given** damaged clothing, **When** the player uses thread and needle or a sewing kit, **Then** the clothing durability increases.
3. **Given** clothing at 0% durability, **When** the player tries to equip it, **Then** the clothing shows as unusable until repaired.

### User Story 4 — Faction uniforms provide identity (Priority: P2)

Wearing a faction uniform affects NPC reactions.

**Acceptance Scenarios**:

1. **Given** the player wears a full military uniform, **When** military NPCs encounter the player, **Then** they treat the player as a friendly ally.
2. **Given** the player wears a mixed uniform (military jacket, civilian pants), **When** military NPCs encounter the player, **Then** they are suspicious (neutral disposition).
3. **Given** the player wears a faction uniform, **When** an enemy faction NPC sees the player, **Then** they become hostile.

## Clothing Slots

| Slot | Description | Overlapping? | Max Items |
|------|-------------|-------------|-----------|
| Head | Head covering (cap, helmet, hood, hat, beanie, turban) | Yes (under hood) | 1 |
| Face Mask | Face covering (surgical, bandana, scarf, mask, goggles) | Yes | 1 |
| Upper Body | Torso covering (t-shirt, hoodie, jacket, coat, shirt, vest, suit-jacket, sweater, flannel) | Yes (under jacket) | 1 |
| Lower Body | Leg/body covering (pants, shorts, skirt, dress, overalls) | No | 1 |
| Shoes | Footwear (sneakers, boots, dress-shoes, sandals, heels) | No | 1 |
| Accessories | Jewelry and gear (glasses, watch, necklace, ring, earrings, headband, belt) | Yes (multiple types) | Up to 3 |

### Slot Detail

- **Head**: Worn on the head mesh. A hood (head slot) can overlap with a hat or cap (head slot) — hood renders above. A helmet replaces any hat/cap/beanie.
- **Face Mask**: Worn on the face mesh. Can be combined with glasses (accessory slot). Goggles render over the eyes regardless of headwear.
- **Upper Body**: Layered — a shirt can be worn under a jacket. Only one primary upper body item can be equipped at a time (e.g., jacket overrides t-shirt visually).
- **Lower Body**: Only one item. Dress overrides pants visually; overalls override pants but can layer over a shirt.
- **Shoes**: Only one item. Heels replace sneakers/boots entirely.
- **Accessories**: Up to 3 accessory types can be worn simultaneously (e.g., glasses + watch + belt).

## Clothing Options per Slot

### Head Slot

| Type | Description | Stealth | Protection | Warmth |
|------|-------------|---------|------------|--------|
| None | No head covering | 0 | 0 | 0 |
| Cap | Baseball cap, flat cap | 0 | +2 | +5 |
| Helmet | Tactical helmet, construction helmet, military helmet | −10 | +25 | +5 |
| Hood | Hoodie hood, separate hood | +5 | +3 | +10 |
| Hat | Wide-brim hat, newsboy cap | 0 | +5 | +8 |
| Beanie | Knit beanie | +3 | +2 | +15 |
| Turban | Cloth turban | +2 | +5 | +10 |

### Face Mask Slot

| Type | Description | Stealth | Protection | Comfort |
|------|-------------|---------|------------|---------|
| None | No face covering | 0 | 0 | 0 |
| Surgical | Medical face mask | +5 | +10 | −5 |
| Bandana | Cloth bandana | +10 | +5 | 0 |
| Scarf | Heavy scarf wrapped around face | +15 | +8 | −3 |
| Mask | Full face mask (gas mask variant) | +20 | +25 | −15 |
| Goggles | Safety/gas goggles | +5 | +15 | −8 |

### Upper Body Slot

| Type | Description | Stealth | Protection | Warmth | Comfort |
|------|-------------|---------|------------|--------|---------|
| T-shirt | Cotton t-shirt | 0 | +2 | +5 | +10 |
| Hoodie | Cotton hoodie | +5 | +5 | +15 | +8 |
| Jacket | Leather or synthetic jacket | +8 | +15 | +12 | +5 |
| Coat | Long winter coat | +5 | +10 | +25 | +3 |
| Shirt | Dress shirt, button-up | 0 | +3 | +5 | +7 |
| Vest | Tactical vest, body vest | +3 | +20 | +5 | −5 |
| Suit-jacket | Formal suit jacket | 0 | +5 | +10 | +2 |
| Sweater | Knit sweater | +3 | +5 | +20 | +5 |
| Flannel | Plaid flannel shirt | +5 | +8 | +12 | +4 |

### Lower Body Slot

| Type | Description | Stealth | Protection | Comfort |
|------|-------------|---------|------------|---------|
| Pants | Standard cargo or work pants | +3 | +5 | +8 |
| Shorts | Knee-length shorts | 0 | +2 | +12 |
| Skirt | Casual skirt | 0 | +2 | +10 |
| Dress | Full-body dress | 0 | +3 | +7 |
| Overalls | Work overalls | +5 | +8 | +5 |

### Shoes Slot

| Type | Description | Stealth | Comfort | Mobility |
|------|-------------|---------|---------|----------|
| Sneakers | Athletic sneakers | +5 | +15 | 0 |
| Boots | Tactical boots, hiking boots | +3 | +8 | +5 |
| Dress-shoes | Formal shoes | 0 | +5 | −5 |
| Sandals | Open sandals | 0 | 0 | +10 |
| Heels | Women's heels | −5 | −10 | −15 |

### Accessories Slot

| Type | Description | Modifier | Max Equipped |
|------|-------------|----------|-------------|
| Glasses | Prescription or sunglasses | +5 vision range | 1 |
| Watch | Wrist watch | +5 awareness | 1 |
| Necklace | Chain or pendant necklace | +3 charm (NPC interactions) | 1 |
| Ring | Decorative or faction ring | +3 charm or faction rep | 1 |
| Earrings | Studs or hoops | +3 charm (NPC interactions) | 1 |
| Headband | Sports or decorative headband | +5 sweat management (stamina) | 1 |
| Belt | Utility belt, dress belt | +2 weight capacity (if utility) | 1 |

Note: Accessories of different types can all be equipped simultaneously (up to 3 total accessory slots).

## Clothing Modifiers

| Modifier | Description | Range | Effects |
|----------|-------------|-------|---------|
| Warmth | Insulation against cold environments | −15 to +25 | Slows or accelerates hypothermia. High warmth causes overheating in hot environments. |
| Protection | Damage reduction from physical threats | 0 to +25 | Reduces damage from bullets, shrapnel, falls, and environmental hazards. |
| Stealth | Ability to move undetected | −15 to +20 | Modifies noise generation and visual detection range. |
| Comfort | Wearing comfort affecting stamina regen | −15 to +15 | Impacts stamina regeneration rate, fatigue accumulation, and focus. |

### Modifier Interaction Rules

- **Conflicting modifiers**: When two clothing layers provide conflicting modifiers, the more outer layer takes precedence (e.g., a coat overrides a jacket's warmth).
- **Overweight clothing**: Total clothing weight exceeding 20 kg imposes a 25% movement speed penalty.
- **Overheating**: Total warmth exceeding +30 causes stamina drain in hot environments (desert, fire zones).
- **Overcooling**: Total warmth below −10 causes stamina drain in cold environments (winter, night).

## Faction Clothing

| Faction | Uniform Colors | Clothing Types | Disposition |
|---------|---------------|----------------|-------------|
| Militia | Olive green, tan | Tactical vest, jacket, pants, helmet | Friendly to player if rep ≥ 0 |
| Military | Camouflage (multi-tone) | Full uniform, combat boots, helmet | Hostile unless rep ≥ 50 |
| Medical | White with red cross | Lab coat, scrubs, badge | Friendly to all factions |
| Police | Blue uniform, duty belt | Shirt, pants, jacket, cap | Hostile unless rep ≥ 40 |
| Scavengers | Mismatched, patchwork | Any combination | Neutral by default |
| Engineers | Yellow vest, hard hat | Work shirt, overalls, helmet | Friendly to player if rep ≥ 20 |
| Gang (Red) | Red bandana, red accents | Jacket, pants, boots | Hostile unless rep ≥ 60 |
| Gang (Blue) | Blue bandana, blue accents | Jacket, pants, boots | Hostile unless rep ≥ 60 |
| Rich Elite | Designer suits | Suit-jacket, dress-shoes, accessories | Friendly if rep ≥ 80 |

### Faction Clothing Rules

- **Full uniform**: Wearing all pieces matching a faction grants full faction reputation bonus.
- **Partial uniform**: Wearing 1–2 pieces matching a faction grants half reputation bonus.
- **Mixed factions**: Wearing pieces from multiple factions causes confusion (NPCs treat the player as neutral or suspicious).
- **Faction-specific items**: Some items are exclusively available to certain factions and cannot be worn without reputation.

## Durability System

| Wear Source | Damage per Event |
|-------------|-----------------|
| Combat (nearby explosion) | 5–20 |
| Combat (direct bullet) | 10–30 |
| Environmental (fire) | 3 per second |
| Wear (running, crawling) | 0.005 per minute |
| Sewing kit use | +10 to +30 |
| Tailor shop use | +25 to +100 |
| Repair bench use | +20 to +60 |

At 0% durability, the clothing item is destroyed and removed. If the item is equipped, it is unequipped and dropped.

## Requirements

- **FR-001**: Six clothing slots function with correct slot constraints. Rows: `GAME-ASSET-EQUIPMENT-CLOTHING-R001`, `GAME-ASSET-EQUIPMENT-CLOTHING-R002`.
- **FR-002**: Each slot has all documented clothing options available. Rows: `GAME-ASSET-EQUIPMENT-CLOTHING-R003`, `GAME-ASSET-EQUIPMENT-CLOTHING-R004`.
- **FR-003**: Clothing modifiers (warmth, protection, stealth, comfort) are applied correctly. Rows: `GAME-ASSET-EQUIPMENT-CLOTHING-R005`, `GAME-ASSET-EQUIPMENT-CLOTHING-R006`.
- **FR-004**: Faction uniforms affect NPC disposition based on completeness and reputation. Rows: `GAME-ASSET-EQUIPMENT-CLOTHING-R007`, `GAME-ASSET-EQUIPMENT-CLOTHING-R008`.
- **FR-005**: Clothing degrades from use and can be repaired. Rows: `GAME-ASSET-EQUIPMENT-CLOTHING-R009`, `GAME-ASSET-EQUIPMENT-CLOTHING-R010`.
- **FR-006**: Layered clothing renders without clipping. Rows: `GAME-ASSET-EQUIPMENT-CLOTHING-R011`, `GAME-ASSET-EQUIPMENT-CLOTHING-R012`.
- **FR-007**: Overweight and extreme temperature modifiers affect gameplay. Rows: `GAME-ASSET-EQUIPMENT-CLOTHING-R013`, `GAME-ASSET-EQUIPMENT-CLOTHING-R014`.
- **FR-008**: Accessories support up to 3 simultaneously equipped items. Rows: `GAME-ASSET-EQUIPMENT-CLOTHING-R015`, `GAME-ASSET-EQUIPMENT-CLOTHING-R016`.

## Success Criteria

- **SC-001**: All 40+ clothing options provide correct modifier values and render correctly. Rows: `GAME-ASSET-EQUIPMENT-CLOTHING-R003.1`.
- **SC-002**: Faction reputation system correctly responds to full, partial, and mixed uniforms. Rows: `GAME-ASSET-EQUIPMENT-CLOTHING-R007.1`.

## Data model

### Clothing definition (`data/equipment/clothing/{id}.json`)

```json
{
  "id": "clothing.jacket.tactical.olive",
  "version": 1,
  "slot": "upper-body",
  "name": "Tactical Field Jacket",
  "faction": "militia",
  "rarity": "uncommon",
  "value": 120,
  "itemWeight": 2.5,
  "baseDurability": 200,
  "currentDurability": 200,
  "modifiers": {
    "stealth": 8,
    "protection": 15,
    "warmth": 12,
    "comfort": 5
  },
  "factionBonus": {
    "faction": "militia",
    "dispositionModifier": 20,
    "requiresFullUniform": false
  },
  "layerOrder": 3,
  "glbPath": "assets/equipment/clothing/jacket_tactical_olive.glb",
  "iconPath": "assets/ui/icons/clothing_upper_tactical_jacket.png"
}
```

### Character clothing state (`data/character/clothing.json`)

```json
{
  "characterId": "char_player_001",
  "slots": {
    "head": { "item": "clothing.helmet.tactical", "durability": 85, "equipped": true },
    "face-mask": { "item": "clothing.bandana.black", "durability": 100, "equipped": true },
    "upper-body": { "item": "clothing.jacket.tactical.olive", "durability": 92, "equipped": true },
    "lower-body": { "item": "clothing.pants.cargo.green", "durability": 78, "equipped": true },
    "shoes": { "item": "clothing.boots.tactical", "durability": 65, "equipped": true },
    "accessories": [
      { "item": "clothing.glasses.sunglasses", "durability": 100, "equipped": true },
      { "item": "clothing.watch.military", "durability": 100, "equipped": true },
      { "item": "clothing.belt.utility", "durability": 100, "equipped": true }
    ]
  },
  "totalWeight": 15.2,
  "totalWarmth": 38,
  "totalProtection": 22,
  "totalStealth": 13,
  "totalComfort": 33
}
```

## Blender integration for devs

When a game dev wants to create or modify a clothing item:

1. **New model**: Use `blender_generate_3d` with a prompt like "low-poly tactical jacket, olive green, zippered pockets, military style".
2. **Palette compliance**: The model must use kit palette colors.
3. **Layer ordering**: Each clothing item has a `layerOrder` value (1 = innermost, 10 = outermost). Items at higher orders render above lower ones.
4. **Damage states**: Export 3 LODs — pristine, worn (scuff marks, faded color), destroyed (torn, frayed edges).
5. **Poly budget**:
   - Head items: 800 tris
   - Face items: 500 tris
   - Upper body: 2000 tris
   - Lower body: 1500 tris
   - Shoes: 1000 tris
   - Accessories: 300 tris
6. **Register**: Add to `data/equipment/clothing/options.json` with slot, modifiers, and layer order.

```json
// data/equipment/clothing/options.json
{
  "head": ["none", "cap", "helmet", "hood", "hat", "beanie", "turban"],
  "face-mask": ["none", "surgical", "bandana", "scarf", "mask", "goggles"],
  "upper-body": ["t-shirt", "hoodie", "jacket", "coat", "shirt", "vest", "suit-jacket", "sweater", "flannel"],
  "lower-body": ["pants", "shorts", "skirt", "dress", "overalls"],
  "shoes": ["sneakers", "boots", "dress-shoes", "sandals", "heels"],
  "accessories": ["glasses", "watch", "necklace", "ring", "earrings", "headband", "belt"]
}
```

## Asset inventory (to be created)

| # | Asset ID | Slot | Type | Format | Poly Budget | Rarity |
|---|----------|------|------|--------|-------------|--------|
| 1 | `clothing.tshirt.basic-white` | upper-body | t-shirt | GLB | 1200 | common (x5) |
| 2 | `clothing.tshirt.basic-black` | upper-body | t-shirt | GLB | 1200 | common (x3) |
| 3 | `clothing.hoodie.grey` | upper-body | hoodie | GLB | 1500 | common (x4) |
| 4 | `clothing.hoodie.militia` | upper-body | hoodie | GLB | 1500 | uncommon (x2) |
| 5 | `clothing.jacket.leather-black` | upper-body | jacket | GLB | 2000 | uncommon (x3) |
| 6 | `clothing.jacket.tactical-olive` | upper-body | jacket | GLB | 2000 | uncommon (x4) |
| 7 | `clothing.jacket.militia-uniform` | upper-body | jacket | GLB | 2000 | rare (x3) |
| 8 | `clothing.coat.winter-heavy` | upper-body | coat | GLB | 2200 | rare (x2) |
| 9 | `clothing.shirt.dress-white` | upper-body | shirt | GLB | 1400 | common (x3) |
| 10 | `clothing.vest.tactical` | upper-body | vest | GLB | 1800 | uncommon (x3) |
| 11 | `clothing.suit-jacket.formal` | upper-body | suit-jacket | GLB | 1800 | rare (x2) |
| 12 | `clothing.suit-jacket.rich-elite` | upper-body | suit-jacket | GLB | 1800 | legendary (x1) |
| 13 | `clothing.sweater.wool-brown` | upper-body | sweater | GLB | 1600 | common (x2) |
| 14 | `clothing.flannel.plaid-red` | upper-body | flannel | GLB | 1600 | common (x2) |
| 15 | `clothing.pants.cargo-green` | lower-body | pants | GLB | 1500 | common (x5) |
| 16 | `clothing.pants.militia-uniform` | lower-body | pants | GLB | 1500 | uncommon (x3) |
| 17 | `clothing.pants.military-uniform` | lower-body | pants | GLB | 1500 | rare (x2) |
| 18 | `clothing.pants.black-slim` | lower-body | pants | GLB | 1500 | uncommon (x2) |
| 19 | `clothing.shorts.cargo-khaki` | lower-body | shorts | GLB | 1200 | common (x2) |
| 20 | `clothing.skirt.casual-blue` | lower-body | skirt | GLB | 1300 | common (x2) |
| 21 | `clothing.dress.formal-black` | lower-body | dress | GLB | 1500 | uncommon (x2) |
| 22 | `clothing.overalls.work-blue` | lower-body | overalls | GLB | 1600 | common (x3) |
| 23 | `clothing.sneakers.white` | shoes | sneakers | GLB | 1000 | common (x5) |
| 24 | `clothing.sneakers.black` | shoes | sneakers | GLB | 1000 | common (x3) |
| 25 | `clothing.boots.tactical` | shoes | boots | GLB | 1200 | uncommon (x4) |
| 26 | `clothing.boots.hiking-brown` | shoes | boots | GLB | 1200 | common (x2) |
| 27 | `clothing.dress-shoes.black` | shoes | dress-shoes | GLB | 1000 | uncommon (x2) |
| 28 | `clothing.sandals.outdoor` | shoes | sandals | GLB | 600 | common (x1) |
| 29 | `clothing.heels.formal-black` | shoes | heels | GLB | 800 | uncommon (x2) |
| 30 | `clothing.hat.baseball-grey` | head | cap | GLB | 800 | common (x3) |
| 31 | `clothing.hat.wide-brim` | head | hat | GLB | 800 | uncommon (x1) |
| 32 | `clothing.helmet.tactical` | head | helmet | GLB | 1000 | uncommon (x4) |
| 33 | `clothing.helmet.military` | head | helmet | GLB | 1000 | rare (x3) |
| 34 | `clothing.helmet.construction` | head | helmet | GLB | 1000 | common (x2) |
| 35 | `clothing.hood.separate` | head | hood | GLB | 600 | common (x2) |
| 36 | `clothing.beanie.knit-blue` | head | beanie | GLB | 500 | common (x3) |
| 37 | `clothing.turban.cloth-white` | head | turban | GLB | 500 | uncommon (x1) |
| 38 | `clothing.bandana.black` | face-mask | bandana | GLB | 500 | common (x5) |
| 39 | `clothing.bandana.red` | face-mask | bandana | GLB | 500 | common (x3) |
| 40 | `clothing.mask.surgical` | face-mask | surgical | GLB | 400 | common (x10) |
| 41 | `clothing.mask.gas-black` | face-mask | mask | GLB | 600 | rare (x2) |
| 42 | `clothing.goggles.safety` | face-mask | goggles | GLB | 500 | uncommon (x2) |
| 43 | `clothing.goggles.sunglasses` | accessories | glasses | GLB | 300 | common (x4) |
| 44 | `clothing.watch.military` | accessories | watch | GLB | 200 | uncommon (x2) |
| 45 | `clothing.belt.utility` | accessories | belt | GLB | 250 | common (x5) |
| 46 | `clothing.necklace.chain` | accessories | necklace | GLB | 200 | uncommon (x2) |
| 47 | `clothing.ring.faction-militia` | accessories | ring | GLB | 150 | rare (x1) |
| 48 | `clothing.headband.sports` | accessories | headband | GLB | 200 | common (x2) |
| 49 | `clothing.earrings.studs-silver` | accessories | earrings | GLB | 150 | uncommon (x2) |
| 50 | `clothing.necklace.medal-valor` | accessories | necklace | GLB | 200 | legendary (x1) |

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-ASSET-EQUIPMENT-CLOTHING-R001, GAME-ASSET-EQUIPMENT-CLOTHING-R002 | Clothing slots | T-2001 | |
| FR-002 | GAME-ASSET-EQUIPMENT-CLOTHING-R003, GAME-ASSET-EQUIPMENT-CLOTHING-R004 | Clothing options | T-2002 | |
| FR-003 | GAME-ASSET-EQUIPMENT-CLOTHING-R005, GAME-ASSET-EQUIPMENT-CLOTHING-R006 | Clothing modifiers | T-2003 | |
| FR-004 | GAME-ASSET-EQUIPMENT-CLOTHING-R007, GAME-ASSET-EQUIPMENT-CLOTHING-R008 | Faction uniforms | T-2004 | |
| FR-005 | GAME-ASSET-EQUIPMENT-CLOTHING-R009, GAME-ASSET-EQUIPMENT-CLOTHING-R010 | Durability | T-2005 | |
| FR-006 | GAME-ASSET-EQUIPMENT-CLOTHING-R011, GAME-ASSET-EQUIPMENT-CLOTHING-R012 | Layer rendering | T-2006 | |
| FR-007 | GAME-ASSET-EQUIPMENT-CLOTHING-R013, GAME-ASSET-EQUIPMENT-CLOTHING-R014 | Environmental effects | T-2007 | |
| FR-008 | GAME-ASSET-EQUIPMENT-CLOTHING-R015, GAME-ASSET-EQUIPMENT-CLOTHING-R016 | Accessory limits | T-2008 | |

A question that blocks a row carries the marker `[NEEDS CLARIFICATION: <question>]` in this file.
