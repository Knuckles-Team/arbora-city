# GAME-ASSET-CONTENT-MISSIONS — Mission content data-driven assets

Owner: arbora-city.
Cross-repo IDs: `CITY-KIT-R001` (kit palette), `GAME-ASSET-MISSIONS-R001` (parent missions spec), `CONN-BLENDER-CONNECTOR-CONTENT-R008` (Blender review).
Public provenance: this specification.

## Outcome

This document defines the complete mission content system — all mission types, objective chains, reward formulas, trigger conditions, and example mission data structures — as structured JSON-driven assets. The parent spec `specs/game-asset/missions/spec.md` covers the Blender/asset pipeline; this spec covers the narrative and gameplay data that populate the city with missions.

## Asset Categories

| Category | Count | Description |
|----------|-------|-------------|
| `mission.type` | 10 | delivery, escort, combat, exploration, puzzle, social, investigation, sabotage, rescue, trade |
| `mission.objective` | 12 | find, deliver, defend, attack, recover, destroy, follow, protect, interrogate, collect, escape, craft |
| `mission.rewards` | 6 | money, XP, items, reputation, faction-standing, unlocks |
| `mission.triggers` | 5 | npc-greeting, location-based, time-based, quest-giver-based, event-based |
| `mission.difficulty` | 4 | street-level, mid-level, professional, legendary |
| `mission.state` | 5 | accepted, in-progress, completed, failed, abandoned |
| `mission.prerequisites` | 5 | faction-standing, skill-level, previous-missions, item-requirements, reputation-threshold |

### Mission Types Reference

| Type | Description | Primary Objective | Typical Difficulty |
|------|-------------|-------------------|-------------------|
| `delivery` | Transport items or people between locations | find → collect → deliver | street-level → mid-level |
| `escort` | Protect an NPC while they travel to a destination | follow → protect → deliver | mid-level → professional |
| `combat` | Eliminate enemies or capture a position | attack → defend → recover | mid-level → professional |
| `exploration` | Discover and map unknown areas | find → recover | street-level → mid-level |
| `puzzle` | Solve environmental or logic puzzles | find → interact → recover | mid-level → professional |
| `social` | Persuade, deceive, or negotiate with NPCs | interrogate → explain → defend | street-level → mid-level |
| `investigation` | Gather evidence and uncover secrets | find → collect → deliver | mid-level → professional |
| `sabotage` | Disable or destroy enemy assets | find → destroy → escape | professional → legendary |
| `rescue` | Free captured or trapped individuals | attack → recover → escape | mid-level → professional |
| `trade` | Buy low, sell high, manage a shop | collect → deliver → recover | street-level → mid-level |

### Objective Types Reference

| Objective Type | Description | Success Condition | Failure Condition |
|---------------|-------------|-------------------|-------------------|
| `find` | Locate a target (NPC, object, location) | Target enters proximity radius | Timer expires or target flees |
| `deliver` | Bring a target to a destination point | Target arrives at zone | Target taken damage or lost |
| `defend` | Protect a position or NPC from attackers | Survive wave or timer | Protected target dies or position lost |
| `attack` | Eliminate or disable an enemy | All targets neutralized | Player dies or timer expires |
| `recover` | Retrieve a specific item from a location | Item added to inventory | Item destroyed or replaced |
| `destroy` | Demolish a target structure or asset | Target HP reaches zero | Structure protected or timer expires |
| `follow` | Shadow an NPC without being detected | Reach final waypoint unseen | Detection occurs or target stops |
| `protect` | Keep an ally alive and unharmed | Ally survives entire mission | Ally takes critical damage |
| `interrogate` | Extract information from an NPC | Answer count meets threshold | NPC resists or escapes |
| `collect` | Gather multiple items or evidence | Item count meets threshold | Items lost or corrupted |
| `escape` | Leave a danger zone alive | Exit zone boundary alive | Trapped or cornered |
| `craft` | Build an item from collected components | Recipe completed | Wrong materials or interrupted |

### Reward Types Reference

| Reward Type | Description | Scaling Rule |
|------------|-------------|-------------|
| `money` | Currency reward | Base × difficulty multiplier |
| `XP` | Experience points | Base × difficulty × objective count |
| `items` | Physical items granted | Fixed pool, difficulty affects quality |
| `reputation` | General reputation change | Fixed value, sign depends on mission outcome |
| `faction-standing` | Faction-specific standing change | Base ± modifier, reputation threshold gate |
| `unlocks` | New areas, shops, or abilities gated | Completing mission removes lock |

## User Scenarios & Testing

### User Story 1 — A mission is loaded and validated

A game dev defines a mission using structured JSON.

**Acceptance Scenarios**:

1. **Given** a mission JSON file with all required fields (id, type, title, objectives, rewards, triggers), **When** the engine loads it, **Then** the mission appears in the mission log with a "Available" state.
2. **Given** a mission with missing prerequisites, **When** the player attempts to accept, **Then** the engine displays a gate message listing requirements.
3. **Given** a mission that is in-progress, **When** the player enters the trigger zone without accepting, **Then** the mission does not activate and no objectives appear.

### User Story 2 — A mission progresses through its lifecycle

A player completes a mission from acceptance to reward.

**Acceptance Scenarios**:

1. **Given** a mission in "accepted" state, **When** the first objective is completed, **Then** the state becomes "in-progress" and the next objective is revealed.
2. **Given** a mission in "in-progress" state, **When** all objectives are satisfied, **Then** the state becomes "completed" and rewards are awarded.
3. **Given** a mission in "in-progress" state, **When** the player fails a primary objective, **Then** the state becomes "failed" and the mission must be replayed from the quest-giver.
4. **Given** a mission in "in-progress" state, **When** the player abandons it at a safe house, **Then** the state becomes "abandoned" and can be picked up again.
5. **Given** a mission in "completed" state, **When** the mission type supports replays, **Then** the player may re-accept it for reduced rewards.

### User Story 3 — Mission rewards scale by difficulty

**Acceptance Scenarios**:

1. **Given** a street-level delivery mission with base reward 50 money, **When** the same mission is set to professional difficulty, **Then** the reward scales to 150 money (3× multiplier).
2. **Given** a legendary sabotage mission with 5 objectives, **When** completed, **Then** XP reward = base × 4 (difficulty) × 5 (objectives) = 20× base.

## Requirements

- **FR-001**: Every mission has a unique ID, type, title, and at least one objective. Rows: `GAME-ASSET-CONTENT-MISSIONS-R001`, `GAME-ASSET-CONTENT-MISSIONS-R002`.
- **FR-002**: Every mission has at least one reward defined. Rows: `GAME-ASSET-CONTENT-MISSIONS-R003`, `GAME-ASSET-CONTENT-MISSIONS-R004`.
- **FR-003**: Every mission has trigger conditions specifying how it activates. Rows: `GAME-ASSET-CONTENT-MISSIONS-R005`, `GAME-ASSET-CONTENT-MISSIONS-R006`.
- **FR-004**: Every mission specifies its difficulty level. Rows: `GAME-ASSET-CONTENT-MISSIONS-R007`, `GAME-ASSET-CONTENT-MISSIONS-R008`.
- **FR-005**: Every mission has prerequisites that gate its availability. Rows: `GAME-ASSET-CONTENT-MISSIONS-R009`, `GAME-ASSET-CONTENT-MISSIONS-R010`.
- **FR-006**: Objective chains form a valid sequence — each objective references valid targets. Rows: `GAME-ASSET-CONTENT-MISSIONS-R011`, `GAME-ASSET-CONTENT-MISSIONS-R012`.
- **FR-007**: Mission JSON validates against the schema (all required fields present, types correct, references valid). Rows: `GAME-ASSET-CONTENT-MISSIONS-R013`, `GAME-ASSET-CONTENT-MISSIONS-R014`.

## Mission State Machine

```
                    ┌──────────┐
              ┌────▶│ accepted │──────┐
              │     └──────────┘      │
              │        │              │
              │   accept()│      abandon()
              │        ▼              ▼
    ┌─────────────────┐  ┌──────────┐  ┌──────────┐
    │               in-progress     │  │ abandoned│
    │               ┌─────────┐     │  └──────────┘
    │               │         │     │
    │         complete()│    fail()   │
    │               ▼         ▼       │
    │         ┌──────────┐ ┌─────────┐│
    └────────▶│completed │ │ failed  ││
              └──────────┘ └─────────┘│
              (replayable)   (replayable)
```

States: `available`, `accepted`, `in-progress`, `completed`, `failed`, `abandoned`.

## Content structure (templates to be created)

### Mission template (`data/content/missions/{id}.json`)

```json
{
  "id": "mission_delivery_001",
  "version": 1,
  "type": "delivery",
  "title": "Grocery Run",
  "description": "Deliver a bag of groceries from the downtown market to the apartment complex on 3rd Street.",
  "difficulty": "street-level",
  "reputation": {
    "global": 0,
    "factions": {}
  },
  "prerequisites": {
    "faction-standing": {},
    "skill-level": {},
    "previous-missions": [],
    "item-requirements": [],
    "reputation-threshold": 0
  },
  "objectives": [
    {
      "id": "obj_001",
      "type": "find",
      "target": "grocery_bag",
      "targetRef": "item_grocery_basement",
      "position": { "x": 150.5, "y": 82.3, "z": 0 },
      "zone": "zone_commercial_downtown",
      "proximityRadius": 5.0,
      "description": "Find the grocery bag at the market stall."
    },
    {
      "id": "obj_002",
      "type": "deliver",
      "target": "npc_resident",
      "targetRef": "npc_apartment_301",
      "position": { "x": 220.0, "y": 105.0, "z": 0 },
      "zone": "zone_residential_03",
      "proximityRadius": 3.0,
      "description": "Deliver the groceries to the resident at Apt 301."
    }
  ],
  "rewards": {
    "money": 50,
    "xp": 100,
    "items": [
      { "ref": "item_medkit_basic", "quantity": 1 }
    ],
    "reputation": {
      "global": 5,
      "factions": { "faction_civilians": 3 }
    },
    "unlocks": []
  },
  "triggers": {
    "type": "npc-greeting",
    "npcRef": "npc_mrs_johnson",
    "dialogueLine": "I could use a hand delivering my grocery order...",
    "conditions": {
      "timeOfDay": { "start": 6, "end": 20 },
      "weather": ["any"],
      "proximity": { "radius": 8.0, "zone": "zone_commercial_downtown" }
    }
  },
  "failConditions": [
    { "type": "time-limit", "seconds": 300, "message": "The groceries were left unattended and went bad." },
    { "type": "item-lost", "targetRef": "item_grocery_basement", "message": "The grocery bag was stolen." }
  ],
  "timeline": {
    "day": 0,
    "timeOfDay": { "start": 9, "end": 17 },
    "recurring": false,
    "oneTimeOnly": true
  },
  "branching": {
    "onComplete": {
      "nextMission": "mission_delivery_002",
      "lockOnFail": false
    }
  }
}
```

### Mission difficulty multiplier table

| Difficulty | Money × | XP × | Items Quality | Objectives | Time Limit |
|-----------|--------|-----|--------------|-----------|-----------|
| street-level | 1.0 | 1.0 | basic | 2–3 | 10 min |
| mid-level | 1.5 | 1.5 | standard | 3–4 | 7 min |
| professional | 3.0 | 2.0 | quality | 4–6 | 5 min |
| legendary | 5.0 | 3.0 | premium | 6–8 | 3 min |

### Reward scaling formula

```
moneyReward = baseMoney × difficultyMultiplier
xpReward = baseXP × difficultyMultiplier × objectiveCount
itemQuality = baseQuality × difficultyMultiplier
reputationReward = baseReputation × (1 + factionBonus)
```

### Trigger condition template

```json
{
  "type": "<npc-greeting|location-based|time-based|quest-giver-based|event-based>",
  "conditions": {
    "timeOfDay": { "start": 0, "end": 23 },
    "weather": ["any", "sunny", "rainy", "foggy"],
    "dayOfWeek": ["any", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"],
    "season": ["any", "spring", "summer", "autumn", "winter"],
    "proximity": { "radius": 10.0, "zone": "zone_commercial_downtown" },
    "faction-standing": { "faction_id": -10 },
    "player-level": 5,
    "previous-mission": "mission_delivery_001",
    "player-has-item": ["item_keycard_basic"],
    "global-flag": "festival_harvest_active",
    "random-chance": 0.3
  }
}
```

---

## Example Missions — Delivery (3 examples)

### Mission 1: "Grocery Run"

```json
{
  "id": "mission_delivery_001",
  "version": 1,
  "type": "delivery",
  "title": "Grocery Run",
  "description": "Deliver a bag of groceries from the downtown market to the apartment complex on 3rd Street.",
  "difficulty": "street-level",
  "reputation": { "global": 0, "factions": {} },
  "prerequisites": {
    "faction-standing": {},
    "skill-level": {},
    "previous-missions": [],
    "item-requirements": [],
    "reputation-threshold": 0
  },
  "objectives": [
    {
      "id": "obj_001",
      "type": "find",
      "target": "grocery_bag",
      "targetRef": "item_grocery_basement",
      "position": { "x": 150.5, "y": 82.3, "z": 0 },
      "zone": "zone_commercial_downtown",
      "proximityRadius": 5.0,
      "description": "Find the grocery bag at the market stall."
    },
    {
      "id": "obj_002",
      "type": "deliver",
      "target": "npc_resident",
      "targetRef": "npc_apartment_301",
      "position": { "x": 220.0, "y": 105.0, "z": 0 },
      "zone": "zone_residential_03",
      "proximityRadius": 3.0,
      "description": "Deliver the groceries to the resident at Apt 301."
    }
  ],
  "rewards": {
    "money": 50,
    "xp": 100,
    "items": [{ "ref": "item_medkit_basic", "quantity": 1 }],
    "reputation": { "global": 5, "factions": { "faction_civilians": 3 } },
    "unlocks": []
  },
  "triggers": {
    "type": "npc-greeting",
    "npcRef": "npc_mrs_johnson",
    "dialogueLine": "I could use a hand delivering my grocery order...",
    "conditions": {
      "timeOfDay": { "start": 6, "end": 20 },
      "weather": ["any"],
      "proximity": { "radius": 8.0, "zone": "zone_commercial_downtown" }
    }
  },
  "failConditions": [
    { "type": "time-limit", "seconds": 300, "message": "The groceries were left unattended and went bad." },
    { "type": "item-lost", "targetRef": "item_grocery_basement", "message": "The grocery bag was stolen." }
  ],
  "timeline": { "day": 0, "timeOfDay": { "start": 9, "end": 17 }, "recurring": false, "oneTimeOnly": true },
  "branching": { "onComplete": { "nextMission": "mission_delivery_002", "lockOnFail": false } }
}
```

### Mission 2: "Urgent Prescription"

```json
{
  "id": "mission_delivery_002",
  "version": 1,
  "type": "delivery",
  "title": "Urgent Prescription",
  "description": "The pharmacy is closed and an elderly neighbor needs their medication delivered across town before evening. Rush through the streets.",
  "difficulty": "mid-level",
  "reputation": { "global": 2, "factions": { "faction_civilians": 5 } },
  "prerequisites": {
    "faction-standing": { "faction_civilians": 10 },
    "skill-level": {},
    "previous-missions": ["mission_delivery_001"],
    "item-requirements": [],
    "reputation-threshold": 5
  },
  "objectives": [
    {
      "id": "obj_001",
      "type": "find",
      "target": "prescription_box",
      "targetRef": "item_prescription_elderly",
      "position": { "x": 300.0, "y": 150.0, "z": 0 },
      "zone": "zone_pharmacy_central",
      "proximityRadius": 4.0,
      "description": "Pick up the prescription from the back room of the pharmacy."
    },
    {
      "id": "obj_002",
      "type": "follow",
      "target": "path_to_destination",
      "targetRef": "route_downtown_residential",
      "description": "Take the fastest route to the apartment complex. Avoid traffic congestion zones."
    },
    {
      "id": "obj_003",
      "type": "deliver",
      "target": "npc_elderly",
      "targetRef": "npc_grandpa_mike",
      "position": { "x": 450.0, "y": 200.0, "z": 0 },
      "zone": "zone_residential_07",
      "proximityRadius": 2.0,
      "description": "Hand the prescription directly to Grandpa Mike at his doorstep."
    }
  ],
  "rewards": {
    "money": 120,
    "xp": 350,
    "items": [
      { "ref": "item_energy_drink", "quantity": 2 },
      { "ref": "item_medkit_basic", "quantity": 1 }
    ],
    "reputation": { "global": 8, "factions": { "faction_civilians": 10, "faction_medical": 5 } },
    "unlocks": ["zone_residential_07_fast_route"]
  },
  "triggers": {
    "type": "location-based",
    "conditions": {
      "proximity": { "radius": 12.0, "zone": "zone_pharmacy_central" },
      "timeOfDay": { "start": 17, "end": 21 },
      "weather": ["any"],
      "faction-standing": { "faction_civilians": 10 },
      "global-flag": "pharmacy_closed_flag"
    }
  },
  "failConditions": [
    { "type": "time-limit", "seconds": 180, "message": "The medication expired before reaching its destination." },
    { "type": "item-lost", "targetRef": "item_prescription_elderly", "message": "The prescription box was dropped and torn open." }
  ],
  "timeline": { "day": 0, "timeOfDay": { "start": 17, "end": 20 }, "recurring": false, "oneTimeOnly": false },
  "branching": { "onComplete": { "nextMission": "mission_delivery_003", "lockOnFail": false } }
}
```

### Mission 3: "Shadow Courrier"

```json
{
  "id": "mission_delivery_003",
  "version": 1,
  "type": "delivery",
  "title": "Shadow Courrier",
  "description": "An underground informant needs a package delivered to a contact on the other side of enemy territory. No questions asked.",
  "difficulty": "professional",
  "reputation": { "global": -5, "factions": { "faction_underground": 15, "faction_civilians": -3, "faction_police": -10 } },
  "prerequisites": {
    "faction-standing": { "faction_underground": 25 },
    "skill-level": { "stealth": 3, "navigation": 3 },
    "previous-missions": ["mission_delivery_001", "mission_delivery_002"],
    "item-requirements": [{ "ref": "item_stealth_camouflage", "quantity": 1 }],
    "reputation-threshold": 0
  },
  "objectives": [
    {
      "id": "obj_001",
      "type": "find",
      "target": "package",
      "targetRef": "package_shadow_encrypted",
      "position": { "x": -50.0, "y": -30.0, "z": 0 },
      "zone": "zone_underground_bunker",
      "proximityRadius": 3.0,
      "description": "Collect the encrypted package from the informant's lockbox."
    },
    {
      "id": "obj_002",
      "type": "follow",
      "target": "stealth_route",
      "targetRef": "route_shadows_alleyway",
      "description": "Follow the shadow route through alleys and rooftops. Avoid patrols and cameras."
    },
    {
      "id": "obj_003",
      "type": "deliver",
      "target": "npc_contact",
      "targetRef": "npc_mole_runner",
      "position": { "x": -200.0, "y": -150.0, "z": 0 },
      "zone": "zone_underground_market",
      "proximityRadius": 5.0,
      "description": "Hand the package to the contact. Do not make eye contact."
    }
  ],
  "rewards": {
    "money": 500,
    "xp": 1200,
    "items": [
      { "ref": "item_stealth_camouflage", "quantity": 1 },
      { "ref": "item_encrypted_drive", "quantity": 1 }
    ],
    "reputation": { "global": -5, "factions": { "faction_underground": 15, "faction_police": -10 } },
    "unlocks": ["zone_underground_market_access"]
  },
  "triggers": {
    "type": "npc-greeting",
    "npcRef": "npc_shady_contact",
    "dialogueLine": "I've got something for you. No questions. Just get this to the market.",
    "conditions": {
      "timeOfDay": { "start": 21, "end": 5 },
      "weather": ["any", "rainy", "foggy"],
      "faction-standing": { "faction_underground": 25 },
      "global-flag": "night_era_flag"
    }
  },
  "failConditions": [
    { "type": "detection", "description": "A patrol spotted you with the package.", "message": "The informants network has been compromised." },
    { "type": "time-limit", "seconds": 240, "message": "The contact moved on before you arrived." },
    { "type": "item-lost", "targetRef": "package_shadow_encrypted", "message": "The package was confiscated." }
  ],
  "timeline": { "day": 1, "timeOfDay": { "start": 22, "end": 4 }, "recurring": false, "oneTimeOnly": true },
  "branching": { "onComplete": { "nextMission": "mission_sabotage_001", "lockOnFail": false } }
}
```

---

## Example Missions — Escort (3 examples)

### Mission 1: "Walk Home Safe"

```json
{
  "id": "mission_escort_001",
  "version": 1,
  "type": "escort",
  "title": "Walk Home Safe",
  "description": "An old woman needs help navigating the dimly lit streets after the evening curfew. Guide her safely home.",
  "difficulty": "street-level",
  "reputation": { "global": 5, "factions": { "faction_civilians": 5 } },
  "prerequisites": {
    "faction-standing": {},
    "skill-level": {},
    "previous-missions": [],
    "item-requirements": [],
    "reputation-threshold": 0
  },
  "objectives": [
    {
      "id": "obj_001",
      "type": "find",
      "target": "npc_elderly_woman",
      "targetRef": "npc_mary_reed",
      "position": { "x": 100.0, "y": 200.0, "z": 0 },
      "zone": "zone_residential_02",
      "proximityRadius": 6.0,
      "description": "Find Mrs. Reed waiting at the bus stop."
    },
    {
      "id": "obj_002",
      "type": "follow",
      "target": "npc_mary_reed",
      "targetRef": "npc_mary_reed",
      "description": "Walk with Mrs. Reed along the main route. Stay close to keep her calm.",
      "routeWaypoints": [
        { "x": 100, "y": 200, "z": 0, "label": "bus_stop" },
        { "x": 130, "y": 190, "z": 0, "label": "park_entrance" },
        { "x": 180, "y": 160, "z": 0, "label": "street_corner" },
        { "x": 220, "y": 120, "z": 0, "label": "apartment_gate" }
      ]
    }
  ],
  "rewards": {
    "money": 30,
    "xp": 80,
    "items": [{ "ref": "item_cookie_homemade", "quantity": 1 }],
    "reputation": { "global": 5, "factions": { "faction_civilians": 5 } },
    "unlocks": []
  },
  "triggers": {
    "type": "npc-greeting",
    "npcRef": "npc_mary_reed",
    "dialogueLine": "These streets aren't very safe after dark. Would you mind walking with me?",
    "conditions": {
      "timeOfDay": { "start": 18, "end": 23 },
      "weather": ["any"],
      "proximity": { "radius": 10.0, "zone": "zone_residential_02" }
    }
  },
  "failConditions": [
    { "type": "npc-panic", "message": "Mrs. Reed got too scared and ran off into the darkness." },
    { "type": "time-limit", "seconds": 300, "message": "It got too late and Mrs. Reed insisted on going home alone." }
  ],
  "timeline": { "day": 0, "timeOfDay": { "start": 18, "end": 22 }, "recurring": true, "oneTimeOnly": false },
  "branching": { "onComplete": { "nextMission": null, "lockOnFail": false } }
}
```

### Mission 2: "Wired Witness"

```json
{
  "id": "mission_escort_002",
  "version": 1,
  "type": "escort",
  "title": "Wired Witness",
  "description": "A journalist with critical evidence needs to reach the newspaper office. Gang members are trying to intercept her.",
  "difficulty": "mid-level",
  "reputation": { "global": 3, "factions": { "faction_media": 10, "faction_gang": -5 } },
  "prerequisites": {
    "faction-standing": { "faction_media": 5 },
    "skill-level": { "combat": 2 },
    "previous-missions": ["mission_escort_001"],
    "item-requirements": [{ "ref": "item_weapon_pistol", "quantity": 1 }],
    "reputation-threshold": 0
  },
  "objectives": [
    {
      "id": "obj_001",
      "type": "find",
      "target": "npc_journalist",
      "targetRef": "npc_sarah_chen",
      "position": { "x": 350.0, "y": 100.0, "z": 0 },
      "zone": "zone_journalist_office",
      "proximityRadius": 5.0,
      "description": "Pick up Sarah from the safehouse before the gang finds her."
    },
    {
      "id": "obj_002",
      "type": "follow",
      "target": "npc_sarah_chen",
      "targetRef": "npc_sarah_chen",
      "description": "Escort Sarah through the streets. Be ready to defend her.",
      "routeWaypoints": [
        { "x": 350, "y": 100, "z": 0, "label": "safehouse" },
        { "x": 370, "y": 70, "z": 0, "label": "alley_exit" },
        { "x": 400, "y": 40, "z": 0, "label": "main_street" },
        { "x": 430, "y": 20, "z": 0, "label": "newsroom_door" }
      ],
      "dangerZones": [
        { "position": { "x": 380, "y": 80, "z": 0 }, "radius": 20.0, "threatLevel": "gang_patrol" },
        { "position": { "x": 410, "y": 50, "z": 0 }, "radius": 15.0, "threatLevel": "gang_lookout" }
      ]
    },
    {
      "id": "obj_003",
      "type": "defend",
      "target": "npc_sarah_chen",
      "targetRef": "npc_sarah_chen",
      "position": { "x": 425.0, "y": 25.0, "z": 0 },
      "description": "Defend Sarah during the gang ambush. Hold for 90 seconds."
    }
  ],
  "rewards": {
    "money": 200,
    "xp": 600,
    "items": [
      { "ref": "item_weapon_pistol", "quantity": 1 },
      { "ref": "item_evidence_drive", "quantity": 1 }
    ],
    "reputation": { "global": 3, "factions": { "faction_media": 10, "faction_gang": -5 } },
    "unlocks": ["zone_journalist_office_reputation"]
  },
  "triggers": {
    "type": "quest-giver-based",
    "npcRef": "npc_editor_boss",
    "dialogueLine": "Sarah has something big. I need someone reliable to get her to the office.",
    "conditions": {
      "timeOfDay": { "start": 8, "end": 22 },
      "weather": ["any"],
      "faction-standing": { "faction_media": 5 },
      "global-flag": "gang_threat_active"
    }
  },
  "failConditions": [
    { "type": "npc-injured", "targetRef": "npc_sarah_chen", "message": "Sarah was hurt during the escort." },
    { "type": "time-limit", "seconds": 300, "message": "The gang ambushed her before she reached safety." },
    { "type": "detection", "message": "The gang spotted you with the journalist." }
  ],
  "timeline": { "day": 0, "timeOfDay": { "start": 10, "end": 18 }, "recurring": false, "oneTimeOnly": true },
  "branching": { "onComplete": { "nextMission": "mission_investigation_001", "lockOnFail": false } }
}
```

### Mission 3: "The Doctor's Run"

```json
{
  "id": "mission_escort_003",
  "version": 1,
  "type": "escort",
  "title": "The Doctor's Run",
  "description": "A field surgeon needs to reach the plague quarantine zone. Armed mercenaries are trying to block medical access.",
  "difficulty": "professional",
  "reputation": { "global": 10, "factions": { "faction_medical": 25, "faction_mercenaries": -20 } },
  "prerequisites": {
    "faction-standing": { "faction_medical": 40, "faction_police": 20 },
    "skill-level": { "combat": 5, "leadership": 3 },
    "previous-missions": ["mission_escort_001", "mission_escort_002"],
    "item-requirements": [
      { "ref": "item_weapon_assault", "quantity": 1 },
      { "ref": "item_medkit_advanced", "quantity": 3 }
    ],
    "reputation-threshold": 30
  },
  "objectives": [
    {
      "id": "obj_001",
      "type": "find",
      "target": "npc_surgeon",
      "targetRef": "npc_dr_ramirez",
      "position": { "x": 500.0, "y": 300.0, "z": 0 },
      "zone": "zone_medical_quarter",
      "proximityRadius": 5.0,
      "description": "Find Dr. Ramirez gathering medical supplies."
    },
    {
      "id": "obj_002",
      "type": "follow",
      "target": "npc_dr_ramirez",
      "targetRef": "npc_dr_ramirez",
      "description": "Escort the surgeon through the infected zone. Keep her protected at all costs.",
      "routeWaypoints": [
        { "x": 500, "y": 300, "z": 0, "label": "hospital" },
        { "x": 520, "y": 280, "z": 0, "label": "checkpoint" },
        { "x": 560, "y": 250, "z": 0, "label": "fence_gate" },
        { "x": 600, "y": 220, "z": 0, "label": "quarantine_entrance" }
      ],
      "dangerZones": [
        { "position": { "x": 530, "y": 270, "z": 0 }, "radius": 25.0, "threatLevel": "mercenary_patrol" },
        { "position": { "x": 570, "y": 240, "z": 0 }, "radius": 30.0, "threatLevel": "mercenary_ambush" }
      ]
    },
    {
      "id": "obj_003",
      "type": "defend",
      "target": "npc_dr_ramirez",
      "targetRef": "npc_dr_ramirez",
      "position": { "x": 595.0, "y": 225.0, "z": 0 },
      "waveCount": 3,
      "waveDuration": 120,
      "description": "Defend the quarantine entrance against waves of mercenaries. 3 waves, 2 minutes each."
    }
  ],
  "rewards": {
    "money": 800,
    "xp": 2000,
    "items": [
      { "ref": "item_medkit_advanced", "quantity": 5 },
      { "ref": "item_medal_medical_hero", "quantity": 1 },
      { "ref": "item_weapon_sniper", "quantity": 1 }
    ],
    "reputation": { "global": 10, "factions": { "faction_medical": 25, "faction_mercenaries": -20, "faction_police": 10 } },
    "unlocks": ["zone_quarantine_medical_access", "npc_dr_ramirez_recurring"]
  },
  "triggers": {
    "type": "event-based",
    "dialogueLine": "We need to move now. Lives are on the line.",
    "conditions": {
      "timeOfDay": { "start": 0, "end": 23 },
      "weather": ["any"],
      "faction-standing": { "faction_medical": 40, "faction_police": 20 },
      "global-flag": "plague_quarantine_active"
    }
  },
  "failConditions": [
    { "type": "npc-killed", "targetRef": "npc_dr_ramirez", "message": "Dr. Ramirez was killed in the crossfire." },
    { "type": "time-limit", "seconds": 480, "message": "The quarantine zone became inaccessible." },
    { "type": "wave-failed", "waveNumber": 3, "message": "The mercenaries overran the defense line." }
  ],
  "timeline": { "day": 2, "timeOfDay": { "start": 0, "end": 23 }, "recurring": false, "oneTimeOnly": true },
  "branching": { "onComplete": { "nextMission": "mission_rescue_001", "lockOnFail": false } }
}
```

---

## Objective Chain Examples

### Chain A — Simple Delivery (2 objectives)
```
[obj_001: find] grocery_bag at market
       │
       ▼
[obj_002: deliver] npc_resident at apartment
```

### Chain B — Combat Escort (3 objectives)
```
[obj_001: find] npc_journalist at safehouse
       │
       ▼
[obj_002: follow] escort through route with danger zones
       │
       ▼ (detection triggers)
[obj_003: defend] protect during gang ambush, 90 seconds
```

### Chain C — Multi-Stage Rescue (5 objectives)
```
[obj_001: find] kidnapped_target at warehouse
       │
       ▼
[obj_002: collect] gather intelligence from captive NPC
       │
       ▼
[obj_003: attack] neutralize guards at warehouse entrance
       │
       ▼
[obj_004: recover] extract kidnapped_target
       │
       ▼
[obj_005: escape] leave zone before reinforcements arrive
```

### Chain D — Investigation Puzzle (4 objectives)
```
[obj_001: find] evidence_clue at crime scene
       │
       ▼
[obj_002: collect] gather 3 evidence items (clue, photo, document)
       │
       ▼
[obj_003: interrogate] npc_witness at cafe
       │
       ▼
[obj_004: deliver] evidence to detective at precinct
```

## Mission JSON Schema (summary)

```json
{
  "type": "object",
  "required": ["id", "type", "title", "description", "difficulty", "objectives", "rewards", "triggers"],
  "properties": {
    "id": { "type": "string", "pattern": "^mission_[a-z_]+" },
    "version": { "type": "integer", "minimum": 1 },
    "type": { "type": "string", "enum": ["delivery", "escort", "combat", "exploration", "puzzle", "social", "investigation", "sabotage", "rescue", "trade"] },
    "title": { "type": "string", "minLength": 1 },
    "description": { "type": "string", "minLength": 1 },
    "difficulty": { "type": "string", "enum": ["street-level", "mid-level", "professional", "legendary"] },
    "reputation": { "type": "object", "properties": { "global": { "type": "integer" }, "factions": { "type": "object" } } },
    "prerequisites": { "type": "object" },
    "objectives": { "type": "array", "items": { "$ref": "#/definitions/Objective" } },
    "rewards": { "type": "object" },
    "triggers": { "type": "object" },
    "failConditions": { "type": "array", "items": { "type": "object" } },
    "timeline": { "type": "object" },
    "branching": { "type": "object" }
  }
}
```
