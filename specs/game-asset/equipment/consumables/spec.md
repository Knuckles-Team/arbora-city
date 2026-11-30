# GAME-ASSET-EQUIPMENT-CONSUMABLES — Consumable system, effects, durations, and rarity

Owner: arbora-city.
Cross-repo IDs: `GAME-ASSET-INVENTORY` (inventory system), `GAME-ASSET-EQUIPMENT` (equipment base).
Public provenance: this specification.

## Outcome

Every consumable item in the game provides a measurable effect (health restoration, stamina restoration, buff, or debuff), has a defined duration (instant, short, medium, or long), a maximum stack size, and a rarity tier that affects potency and value. Consumables are consumed on use, stack by type and rarity, and can provide both beneficial effects and negative side effects (debuffs) that balance powerful items.

## User Scenarios & Testing

### User Story 1 — Player consumes an item for its effect (Priority: P1)

A player uses a consumable to restore health, stamina, or gain a temporary buff.

**Acceptance Scenarios**:

1. **Given** the player is at 60 HP with full stamina, **When** the player uses a med-kit (restores 20 HP), **Then** the player's health becomes 80 HP.
2. **Given** the player is exhausted (stamina at 10%), **When** the player drinks an energy drink, **Then** the player's stamina restores over 30 seconds with a small stamina buff.
3. **Given** the player uses a stimulant, **When** the player consumes it, **Then** the player gains increased movement speed for 2 minutes but takes a 10% damage debuff afterward.

### User Story 2 — Stackable consumables function correctly (Priority: P1)

Consumables stack according to their type and rarity.

**Acceptance Scenarios**:

1. **Given** the player picks up 15 cans of soup (stack size 25), **When** the player finds 12 more, **Then** the total shows as 27 (25 stacked + 2 in a second slot).
2. **Given** the player has 5 common bandages (stack size 25), **When** the player picks up 3 rare bandages, **Then** they go into a separate stack (common and rare do not stack).
3. **Given** the player has a full stack of common food (25/25), **When** the player picks up 1 more common food, **Then** the pickup fails with a "inventory full for this item" message.

### User Story 3 — Buffs and debuffs persist for their duration (Priority: P2)

Buff and debuff effects apply for the specified duration.

**Acceptance Scenarios**:

1. **Given** the player consumes alcohol (buff: +5 charm, debuff: −10 stealth, duration 10 minutes), **When** the player interacts with NPCs 5 minutes later, **Then** the charm bonus is active.
2. **Given** a stimulant's 2-minute speed buff, **When** the buff expires, **Then** the player experiences a stamina drain debuff for 30 seconds.
3. **Given** multiple overlapping buffs, **When** the player checks their status, **Then** all active buffs are listed with their remaining durations.

### User Story 4 — Rare and legendary consumables are more potent (Priority: P2)

Higher rarity consumables provide stronger effects.

**Acceptance Scenarios**:

1. **Given** a common med-kit (restores 10 HP) and a rare med-kit (restores 25 HP), **When** the player uses each at 50 HP, **Then** the common brings the player to 60 HP and the rare to 75 HP.
2. **Given** a legendary energy drink, **When** the player drinks it, **Then** the player receives a longer duration buff than a common energy drink.

## Consumable Types

### Food

| Item | ID Pattern | Health Restored | Duration | Stack Size | Rarity Options |
|------|-----------|-----------------|----------|------------|---------------|
| Canned soup | `item.food.canned-soup.*` | +15 HP | Instant | 25 | common, uncommon |
| Energy bar | `item.food.energy-bar.*` | +20 HP, +5 stamina | Instant | 50 | common, uncommon, rare |
| MRE ration | `item.food.mre.*` | +30 HP, +10 stamina | 2 minutes (sustained) | 25 | common, uncommon |
| Fresh fruit | `item.food.fruit.*` | +10 HP, +3 stamina | Instant | 25 | common |
| Ration pack | `item.food.ration.*` | +25 HP | Instant | 25 | uncommon, rare |
| Fine meal | `item.food.fine-meal.*` | +40 HP, +20 stamina, +5 charm | 10 minutes | 10 | rare, legendary |

### Drink

| Item | ID Pattern | Health Restored | Stamina Restored | Duration | Stack Size | Rarity Options |
|------|-----------|-----------------|-----------------|----------|------------|---------------|
| Water bottle | `item.drink.water.*` | +5 HP, +10 stamina | Instant | 50 | common |
| Soda | `item.drink.soda.*` | +10 stamina, +5 focus | 30 seconds | 50 | common |
| Coffee | `item.drink.coffee.*` | +15 stamina, +5 focus | 2 minutes | 25 | common, uncommon |
| Energy drink | `item.drink.energy.*` | +20 stamina, +5 speed | 30 seconds | 25 | common, uncommon, rare |
| Alcohol (beer) | `item.drink.beer.*` | +5 charm | 2 minutes | 25 | common, uncommon |
| Alcohol (whiskey) | `item.drink.whiskey.*` | +10 charm, −5 stealth | 2 minutes | 10 | uncommon, rare |
| Alcohol (fine wine) | `item.drink.wine.*` | +15 charm, −10 stealth | 10 minutes | 10 | rare, legendary |
| Healing tea | `item.drink.healing-tea.*` | +30 HP | Instant | 10 | uncommon, rare, legendary |
| Poison antidote | `item.drink.antidote.*` | Cures poison | 30 seconds | 10 | uncommon, rare, legendary |

### Medicine

| Item | ID Pattern | Effect | Duration | Stack Size | Rarity Options |
|------|-----------|--------|----------|------------|---------------|
| Bandage | `item.medicine.bandage.*` | +10 HP | Instant | 25 | common |
| Med kit | `item.medicine.med-kit.*` | +20 HP | Instant | 25 | common, uncommon |
| Antibiotics | `item.medicine.antibiotics.*` | +30 HP, cures disease | Instant | 10 | uncommon |
| Painkiller | `item.medicine.painkiller.*` | +40 HP, −5 stamina regen | 2 minutes | 10 | uncommon, rare |
| Adrenaline shot | `item.medicine.adrenaline.*` | +50 HP, +20 speed, +30 damage | 30 seconds | 5 | rare, legendary |
| Surgery kit | `item.medicine.surgery-kit.*` | +75 HP, cures injuries | Instant | 1 | legendary |
| Stimulant (medical) | `item.medicine.stimulant.*` | +20 HP, +40 stamina, −5 max HP (temporary) | 2 minutes | 5 | rare |

### Energy Drink

| Item | ID Pattern | Effect | Duration | Stack Size | Rarity Options |
|------|-----------|--------|----------|------------|---------------|
| Generic energy drink | `item.energy.generic.*` | +15 stamina | 30 seconds | 25 | common, uncommon |
| Branded energy drink | `item.energy.branded.*` | +25 stamina, +5 focus | 30 seconds | 25 | uncommon, rare |
| Experimental energy drink | `item.energy.experimental.*` | +40 stamina, +10 speed, debuff: +20% damage taken | 30 seconds | 10 | rare |
| Ultra energy drink | `item.energy.ultra.*` | +60 stamina, +15 speed, debuff: stamina drain 30s after | 2 minutes | 5 | legendary |

### Stimulants (illicit)

| Item | ID Pattern | Effect | Duration | Stack Size | Rarity | Side Effect |
|------|-----------|--------|----------|------------|--------|-------------|
| Stim-patch | `item.stim.stim-patch.*` | +20 speed, +10 damage | 2 minutes | 10 | uncommon | −10 stealth, −5 max HP (temp) |
| Injectors | `item.stim.injector.*` | +35 speed, +20 damage | 1 minute | 5 | rare | −15 stealth, −15 max HP (temp) |
| Experimental serum | `item.stim.sherum.*` | +50 speed, +30 damage, +20 damage resistance | 30 seconds | 1 | legendary | −30 max HP (temp), risk of overdose |

### Alcohol

| Item | ID Pattern | Effect | Duration | Stack Size | Rarity | Side Effect |
|------|-----------|--------|----------|------------|--------|-------------|
| Beer | `item.alcohol.beer.*` | +5 charm | 2 minutes | 25 | common | −5 stealth |
| Whiskey | `item.alcohol.whiskey.*` | +10 charm | 2 minutes | 10 | uncommon | −10 stealth |
| Vodka | `item.alcohol.vodka.*` | +15 charm | 2 minutes | 10 | uncommon | −15 stealth, −5 focus |
| Wine | `item.alcohol.wine.*` | +20 charm | 10 minutes | 5 | rare | −20 stealth, −10 focus |
| Rare vintage | `item.alcohol.vintage.*` | +30 charm, +5 all social | 10 minutes | 1 | legendary | −25 stealth, −10 focus |

## Consumable Effects Detail

| Effect | Description | Example Items |
|--------|-------------|---------------|
| Health restoration | Restores a set amount of HP instantly | Bandage, Med kit, Healing tea, Fine meal |
| Stamina restoration | Restores a set amount of stamina instantly or over time | Water bottle, Soda, Coffee |
| Buff (speed) | Increases movement speed temporarily | Energy drink, Stimulant, Adrenaline shot |
| Buff (damage) | Increases damage dealt temporarily | Adrenaline shot, Stim-patch |
| Buff (damage resistance) | Reduces incoming damage temporarily | Stimulant, Adrenaline shot |
| Buff (charm) | Increases NPC disposition temporarily | Alcohol, Fine meal |
| Buff (stealth) | Reduces detection range temporarily | Rare stealth tea (uncommon items) |
| Buff (focus) | Increases accuracy, reduces HUD clutter temporarily | Coffee, Branded energy drink |
| Buff (awareness) | Increases detection range, highlights NPCs temporarily | Scanner-boosting drink (rare) |
| Debuff (stealth penalty) | Increases detection range | Alcohol variants |
| Debuff (stamina drain) | Drains stamina over time | Experimental energy drink post-effect |
| Debuff (max HP reduction) | Temporarily reduces max HP | Stimulants |
| Cure (poison) | Removes poison status effect | Poison antidote |
| Cure (disease) | Removes disease status effect | Antibiotics |
| Cure (injury) | Heals severe injuries | Surgery kit |

## Consumable Durations

| Duration | Description | Effect Behavior |
|----------|-------------|-----------------|
| Instant | Applies immediately, no timer | Health/stamina restoration, cure effects |
| Short (30s) | Effect lasts 30 seconds | Speed buffs, adrenaline effects |
| Medium (2min) | Effect lasts 2 minutes | Most energy drinks, stimulants, painkillers |
| Long (10min) | Effect lasts 10 minutes | Premium alcohol, rare consumables, fine meals |

### Duration Scaling by Rarity

All timed effects scale with rarity:

| Rarity | Short Duration | Medium Duration | Long Duration |
|--------|---------------|-----------------|---------------|
| Common | 20s | 1.5 min | 7.5 min |
| Uncommon | 30s | 2 min | 10 min |
| Rare | 40s | 3 min | 15 min |
| Legendary | 60s | 5 min | 20 min |

## Consumable Stack Sizes

| Stack Size | Max Items | Applies To |
|------------|-----------|------------|
| Small (10) | 10 | Rare/Legendary meds, stimulants, alcohol, surgical items |
| Medium (25) | 25 | Common/Uncommon meds, food, drinks, basic energy drinks |
| Large (50) | 50 | Common food, soda, water, energy bars |

### Stacking Rules

- Items stack only if they share the same **type**, **rarity**, and **variant** (e.g., "Canned Soup – Common" stacks with "Canned Soup – Common", but not with "Canned Soup – Uncommon").
- Consumables consumed partially (e.g., used half a can of soup) reduce the stack count by the fraction used.
- If a stack reaches 0, the slot becomes empty.
- The player cannot pick up an item if no stack has room and no empty slot is available.

## Rarity Tiers

| Rarity | Effect Scaling | Price Multiplier | Findability | Visual Indicator |
|--------|---------------|-----------------|-------------|-----------------|
| Common | Base effect | 1.0x | Very common (NPCs, shops, common loot) | Grey border |
| Uncommon | +25% effect | 1.5x | Common (loose drops, vendors) | Green border |
| Rare | +50% effect | 2.5x | Uncommon (chests, quest rewards, vendors) | Blue border |
| Legendary | +100% effect | 5.0x | Rare (boss drops, special vendors, crafting) | Orange border |

### Rarity Examples

| Item | Common | Uncommon | Rare | Legendary |
|------|--------|----------|------|-----------|
| Bandage | +10 HP | +15 HP | +25 HP | +40 HP |
| Med kit | +20 HP | +30 HP | +50 HP | +75 HP |
| Energy drink | +15 stamina (20s) | +20 stamina (25s) | +30 stamina (35s) | +50 stamina (50s) |
| Stim-patch | +15 speed (1.5min) | +20 speed (2min) | +25 speed (2.5min) | +35 speed (4min) |
| Whiskey | +10 charm (1.5min) | +15 charm (2min) | +20 charm (3min) | +35 charm (6min) |

## Requirements

- **FR-001**: Six consumable types function with correct effects. Rows: `GAME-ASSET-EQUIPMENT-CONSUMABLES-R001`, `GAME-ASSET-EQUIPMENT-CONSUMABLES-R002`.
- **FR-002**: Consumable effects (health, stamina, buff, debuff, cure) are applied correctly. Rows: `GAME-ASSET-EQUIPMENT-CONSUMABLES-R003`, `GAME-ASSET-EQUIPMENT-CONSUMABLES-R004`.
- **FR-003**: Four duration types (instant, short, medium, long) are supported with timing. Rows: `GAME-ASSET-EQUIPMENT-CONSUMABLES-R005`, `GAME-ASSET-EQUIPMENT-CONSUMABLES-R006`.
- **FR-004**: Three stack sizes (small, medium, large) enforce correct stacking rules. Rows: `GAME-ASSET-EQUIPMENT-CONSUMABLES-R007`, `GAME-ASSET-EQUIPMENT-CONSUMABLES-R008`.
- **FR-005**: Four rarity tiers provide escalating effects and scaling durations. Rows: `GAME-ASSET-EQUIPMENT-CONSUMABLES-R009`, `GAME-ASSET-EQUIPMENT-CONSUMABLES-R010`.
- **FR-006**: Debuffs and side effects apply correctly and expire at the right time. Rows: `GAME-ASSET-EQUIPMENT-CONSUMABLES-R011`, `GAME-ASSET-EQUIPMENT-CONSUMABLES-R012`.
- **FR-007**: Multiple active buffs/debuffs are tracked simultaneously with independent timers. Rows: `GAME-ASSET-EQUIPMENT-CONSUMABLES-R013`, `GAME-ASSET-EQUIPMENT-CONSUMABLES-R014`.
- **FR-008**: Consumables consume the item on use (reducing stack count). Rows: `GAME-ASSET-EQUIPMENT-CONSUMABLES-R015`, `GAME-ASSET-EQUIPMENT-CONSUMABLES-R016`.

## Success Criteria

- **SC-001**: All consumable types provide correct effects, durations, and stack counts. Rows: `GAME-ASSET-EQUIPMENT-CONSUMABLES-R003.1`.
- **SC-002**: Buff/debuff timers function correctly and expire at the right time. Rows: `GAME-ASSET-EQUIPMENT-CONSUMABLES-R005.1`.

## Data model

### Consumable definition (`data/equipment/consumables/{id}.json`)

```json
{
  "id": "item.food.fine-meal.rare",
  "version": 1,
  "type": "food",
  "name": "Rare Fine Meal",
  "rarity": "rare",
  "stackSize": 10,
  "itemWeight": 0.5,
  "value": 450,
  "effects": [
    { "type": "health-restoration", "value": 40, "duration": "instant" },
    { "type": "stamina-restoration", "value": 20, "duration": "instant" },
    { "type": "buff-charm", "value": 5, "duration": "10min", "endEffect": null },
    { "type": "buff-focus", "value": 3, "duration": "10min", "endEffect": null }
  ],
  "consumeAnimation": "eat_fine_meal",
  "consumptionTime": 2.0,
  "glbPath": "assets/equipment/consumables/fine_meal_rare.glb",
  "iconPath": "assets/ui/icons/item_food_fine_meal_rare.png"
}
```

### Active effect tracking (`data/character/active-effects.json`)

```json
{
  "characterId": "char_player_001",
  "activeEffects": [
    {
      "effectId": "buff-stamina-energy-drink",
      "source": "item.drink.energy.rare",
      "type": "stamina-restoration",
      "value": 30,
      "startTime": "2026-11-29T12:00:00Z",
      "duration": "30s",
      "expiresAt": "2026-11-29T12:00:30Z",
      "stackLevel": 1
    },
    {
      "effectId": "buff-speed-stim-patch",
      "source": "item.stim.stim-patch.rare",
      "type": "buff-speed",
      "value": 25,
      "startTime": "2026-11-29T12:05:00Z",
      "duration": "2min",
      "expiresAt": "2026-11-29T12:07:00Z",
      "stackLevel": 1
    },
    {
      "effectId": "debuff-stealth-alcohol",
      "source": "item.alcohol.whiskey.uncommon",
      "type": "debuff-stealth",
      "value": -10,
      "startTime": "2026-11-29T12:10:00Z",
      "duration": "2min",
      "expiresAt": "2026-11-29T12:12:00Z",
      "stackLevel": 1
    }
  ],
  "lastSaved": "2026-11-29T12:12:30Z"
}
```

## Blender integration for devs

When a game dev wants to create a consumable 3D model:

1. **New model**: Use `blender_generate_3d` with a prompt like "low-poly canned soup can, red label, pull-tab top".
2. **Palette compliance**: The model must use kit palette colors.
3. **Rarity variants**: Visual differences between rarities (common = dented, uncommon = clean, rare = branded, legendary = ornate packaging).
4. **Poly budget**:
   - Small items (capsules, pills): 200 tris
   - Medium items (cans, bottles, boxes): 500 tris
   - Large items (mre rations, fine meal trays): 800 tris
5. **Icon sprites**: Each consumable needs a UI icon showing the item and its rarity-colored border.
6. **Register**: Add to `data/equipment/consumables/options.json` with type, effects, duration, and stack size.

```json
// data/equipment/consumables/options.json
{
  "types": ["food", "drink", "medicine", "energy-drink", "stimulants", "alcohol"],
  "stackSizes": { "food": { "common": 50, "uncommon": 25, "rare": 10, "legendary": 10 },
                 "drink": { "common": 50, "uncommon": 25, "rare": 10, "legendary": 5 },
                 "medicine": { "common": 25, "uncommon": 10, "rare": 5, "legendary": 1 },
                 "energy-drink": { "common": 25, "uncommon": 25, "rare": 10, "legendary": 5 },
                 "stimulants": { "common": 10, "uncommon": 10, "rare": 5, "legendary": 1 },
                 "alcohol": { "common": 25, "uncommon": 10, "rare": 5, "legendary": 1 }
  },
  "durations": { "instant": 0, "short": 30, "medium": 120, "long": 600 }
}
```

## Asset inventory (to be created)

| # | Asset ID | Type | Rarity | Format | Poly Budget | Icon Required |
|---|----------|------|--------|--------|-------------|---------------|
| 1 | `item.food.canned-soup.common` | food | common | GLB | 500 | Yes |
| 2 | `item.food.energy-bar.common` | food | common | GLB | 500 | Yes |
| 3 | `item.food.mre.common` | food | common | GLB | 800 | Yes |
| 4 | `item.food.fruit.common` | food | common | GLB | 300 | Yes |
| 5 | `item.food.ration.uncommon` | food | uncommon | GLB | 800 | Yes |
| 6 | `item.food.ration.rare` | food | rare | GLB | 800 | Yes |
| 7 | `item.food.fine-meal.rare` | food | rare | GLB | 800 | Yes |
| 8 | `item.food.fine-meal.legendary` | food | legendary | GLB | 800 | Yes |
| 9 | `item.drink.water.common` | drink | common | GLB | 500 | Yes |
| 10 | `item.drink.soda.common` | drink | common | GLB | 500 | Yes |
| 11 | `item.drink.coffee.common` | drink | common | GLB | 600 | Yes |
| 12 | `item.drink.energy.common` | drink | common | GLB | 500 | Yes |
| 13 | `item.drink.energy.uncommon` | drink | uncommon | GLB | 500 | Yes |
| 14 | `item.drink.energy.rare` | drink | rare | GLB | 500 | Yes |
| 15 | `item.drink.beer.common` | drink | common | GLB | 600 | Yes |
| 16 | `item.drink.whiskey.uncommon` | drink | uncommon | GLB | 600 | Yes |
| 17 | `item.drink.wine.rare` | drink | rare | GLB | 600 | Yes |
| 18 | `item.drink.wine.legendary` | drink | legendary | GLB | 600 | Yes |
| 19 | `item.drink.healing-tea.uncommon` | drink | uncommon | GLB | 400 | Yes |
| 20 | `item.drink.healing-tea.rare` | drink | rare | GLB | 400 | Yes |
| 21 | `item.drink.antidote.uncommon` | drink | uncommon | GLB | 400 | Yes |
| 22 | `item.drink.antidote.rare` | drink | rare | GLB | 400 | Yes |
| 23 | `item.drink.antidote.legendary` | drink | legendary | GLB | 400 | Yes |
| 24 | `item.medicine.bandage.common` | medicine | common | GLB | 300 | Yes |
| 25 | `item.medicine.med-kit.common` | medicine | common | GLB | 500 | Yes |
| 26 | `item.medicine.med-kit.uncommon` | medicine | uncommon | GLB | 500 | Yes |
| 27 | `item.medicine.antibiotics.uncommon` | medicine | uncommon | GLB | 400 | Yes |
| 28 | `item.medicine.painkiller.uncommon` | medicine | uncommon | GLB | 400 | Yes |
| 29 | `item.medicine.painkiller.rare` | medicine | rare | GLB | 400 | Yes |
| 30 | `item.medicine.adrenaline.rare` | medicine | rare | GLB | 500 | Yes |
| 31 | `item.medicine.adrenaline.legendary` | medicine | legendary | GLB | 500 | Yes |
| 32 | `item.medicine.surgery-kit.legendary` | medicine | legendary | GLB | 800 | Yes |
| 33 | `item.medicine.stimulant.rare` | medicine | rare | GLB | 500 | Yes |
| 34 | `item.energy.generic.common` | energy-drink | common | GLB | 500 | Yes |
| 35 | `item.energy.branded.uncommon` | energy-drink | uncommon | GLB | 500 | Yes |
| 36 | `item.energy.experimental.rare` | energy-drink | rare | GLB | 500 | Yes |
| 37 | `item.energy.ultra.legendary` | energy-drink | legendary | GLB | 500 | Yes |
| 38 | `item.stim.stim-patch.uncommon` | stimulants | uncommon | GLB | 300 | Yes |
| 39 | `item.stim.injector.rare` | stimulants | rare | GLB | 300 | Yes |
| 40 | `item.stim.serum.legendary` | stimulants | legendary | GLB | 300 | Yes |
| 41 | `item.alcohol.beer.common` | alcohol | common | GLB | 600 | Yes |
| 42 | `item.alcohol.whiskey.uncommon` | alcohol | uncommon | GLB | 600 | Yes |
| 43 | `item.alcohol.vodka.uncommon` | alcohol | uncommon | GLB | 600 | Yes |
| 44 | `item.alcohol.wine.rare` | alcohol | rare | GLB | 600 | Yes |
| 45 | `item.alcohol.vintage.legendary` | alcohol | legendary | GLB | 600 | Yes |

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-ASSET-EQUIPMENT-CONSUMABLES-R001, GAME-ASSET-EQUIPMENT-CONSUMABLES-R002 | Consumable types | T-4001 | |
| FR-002 | GAME-ASSET-EQUIPMENT-CONSUMABLES-R003, GAME-ASSET-EQUIPMENT-CONSUMABLES-R004 | Consumable effects | T-4002 | |
| FR-003 | GAME-ASSET-EQUIPMENT-CONSUMABLES-R005, GAME-ASSET-EQUIPMENT-CONSUMABLES-R006 | Durations | T-4003 | |
| FR-004 | GAME-ASSET-EQUIPMENT-CONSUMABLES-R007, GAME-ASSET-EQUIPMENT-CONSUMABLES-R008 | Stack sizes | T-4004 | |
| FR-005 | GAME-ASSET-EQUIPMENT-CONSUMABLES-R009, GAME-ASSET-EQUIPMENT-CONSUMABLES-R010 | Rarity scaling | T-4005 | |
| FR-006 | GAME-ASSET-EQUIPMENT-CONSUMABLES-R011, GAME-ASSET-EQUIPMENT-CONSUMABLES-R012 | Debuffs | T-4006 | |
| FR-007 | GAME-ASSET-EQUIPMENT-CONSUMABLES-R013, GAME-ASSET-EQUIPMENT-CONSUMABLES-R014 | Multiple effects | T-4007 | |
| FR-008 | GAME-ASSET-EQUIPMENT-CONSUMABLES-R015, GAME-ASSET-EQUIPMENT-CONSUMABLES-R016 | Consumption | T-4008 | |

A question that blocks a row carries the marker `[NEEDS CLARIFICATION: <question>]` in this file.
