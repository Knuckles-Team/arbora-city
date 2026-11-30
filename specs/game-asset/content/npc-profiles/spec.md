# GAME-ASSET-CONTENT-NPC-PROFILES — NPC profile, personality, schedule, and relationship data

Owner: arbora-city.
Cross-repo IDs: `CITY-KIT-R001` (kit palette), `GAME-ASSET-CHARACTERS-R001` (parent characters spec), `GAME-ASSET-CONTENT-DIALOGUE-R001` (dialogue spec).
Public provenance: this specification.

## Outcome

This document defines the complete NPC profile system — every NPC's attributes, personality traits, behaviors, schedules, relationships, and memories — as structured JSON-driven assets. NPCs are not just static figures; they have routines, feelings, connections, and remember past interactions.

## Asset Categories

| Category | Count | Description |
|----------|-------|-------------|
| `npc.attribute` | 7 | name, age, role, faction, mood, schedule, relationships |
| `npc.personality` | 8 | friendly, hostile, curious, timid, brave, greedy, honest, cunning |
| `npc.behavior` | 6 | shopping, commuting, working, resting, socializing, playing |
| `npc.relationship` | 5 | family, friendship, rivalry, romance, professional |
| `npc.schedule` | 4 | morning, afternoon, evening, night |
| `npc.memory` | variable | Remembers player actions, remembers other NPCs |
| `npc.mood` | 8 | happy, angry, sad, neutral, scared, surprised, suspicious, bored |

### NPC Attributes Reference

| Attribute | Type | Description | Example |
|-----------|------|-------------|---------|
| `name` | string | Full name of the NPC | "Mrs. Eleanor Johnson" |
| `age` | integer | Approximate age in years | 67 |
| `role` | string | Primary social role | "Grocery Shop Owner" |
| `faction` | string | Faction affiliation | "faction_civilians" |
| `mood` | string | Current emotional state (dynamic) | "neutral" → "happy" |
| `schedule` | object | Daily activity timeline (dynamic) | { "06:00": "wake", ... } |
| `relationships` | array | Other NPCs this NPC knows | [ { "npcId": "npc_mechanic", "type": "friendship" } ] |

### Personality Traits Reference

| Trait | Behavior Effect | Dialogue Effect | Social Effect |
|-------|---------------|----------------|--------------|
| `friendly` | Greetings passersby, offers help | Warm greetings, positive responses | Attracts friends, repels enemies |
| `hostile` | Confronts strangers, defensive language | Threatening, dismissive dialogue | Repels friends, attracts rivals |
| `curious` | Follows NPCs to watch, investigates | Asks many questions, seeks gossip | Attracts storytellers |
| `timid` | Avoids conflict, stays in groups | Quiet, hesitant speech | Attracts protectors |
| `brave` | Stands ground against threats, defends others | Bold, assertive dialogue | Attracts allies, challenges enemies |
| `greedy` | Hoards items, haggles aggressively | Transactional dialogue, price focus | Attracts merchants, dislikes fair workers |
| `honest` | Tells truth, refuses to lie | Direct, truthful responses | Trusted by officials, disliked by criminals |
| `cunning` | Manipulates situations, double-talks | Evasive, clever dialogue | Attracts schemers, distrustful of honest |

### NPC Behaviors Reference

| Behavior | Description | Trigger | Associated NPC Type |
|----------|-------------|---------|-------------------|
| `shopping` | Visits stores, browses items | Time-of-day, needs | merchant, civilian |
| `commuting` | Travels between home and work | Schedule time | worker, civilian |
| `working` | Performs job duties | Work hours | worker, specialist, merchant |
| `resting` | Sits or lies down, idle animation | Sleep hours, breaks | worker, civilian |
| `socializing` | Talks with nearby NPCs | Proximity + free time | civilian, specialist |
| `playing` | Engages in leisure activity | Free time, festivals | civilian, worker |

### NPC Relationship Types Reference

| Type | Description | Influence on Interaction |
|------|-------------|------------------------|
| `family` | Blood relatives or adopted family members | High loyalty, protective behavior |
| `friendship` | Mutual positive regard | Cooperative, shares information |
| `rivalry` | Competitive or antagonistic relationship | Refuses help, may report to authorities |
| `romance` | Romantic interest | Special dialogue, may give gifts |
| `professional` | Work or business relationship | Transactional, professional courtesy |

### NPC Schedule Templates

| Time Block | Clock Range | Typical Activity | Associated NPCs |
|-----------|-------------|-----------------|----------------|
| `morning` | 06:00–12:00 | Wake, breakfast, commute, open shop | All types |
| `afternoon` | 12:00–18:00 | Work, lunch break, continue duties | worker, merchant, specialist |
| `evening` | 18:00–22:00 | Commute home, dinner, socialize | All types |
| `night` | 22:00–06:00 | Rest, sleep,宵禁 patrol (guards) | All types |

## User Scenarios & Testing

### User Story 1 — An NPC follows a daily schedule

A player observes an NPC's behavior throughout the day.

**Acceptance Scenarios**:

1. **Given** an NPC with a defined schedule, **When** it is 08:00, **Then** the NPC is at their workplace performing their job duties.
2. **Given** an NPC with a defined schedule, **When** it is 22:00, **Then** the NPC is at home resting or sleeping.
3. **Given** an NPC with a defined schedule, **When** the player approaches during a socializing block, **Then** the NPC engages in conversation with nearby NPCs first, then acknowledges the player.

### User Story 2 — NPCs remember past interactions

A player interacts with an NPC, and the memory persists.

**Acceptance Scenarios**:

1. **Given** a player helped an NPC during a mission, **When** the player approaches the same NPC the next day, **Then** the NPC's greeting includes a reference to the previous interaction and the NPC's mood is improved.
2. **Given** a player stole from an NPC, **When** the player approaches that NPC later, **Then** the NPC responds with hostility and may call guards.
3. **Given** an NPC witnessed the player helping another NPC, **When** the player approaches, **Then** the NPC may reference the witnessed act and respond more positively.

### User Story 3 — NPC relationships affect behavior

An NPC's relationships with other NPCs influence how they act.

**Acceptance Scenarios**:

1. **Given** two NPCs with a rivalry relationship, **When** one NPC approaches the other, **Then** the targeted NPC responds with hostility.
2. **Given** two NPCs with a friendship relationship, **When** one NPC is in distress, **Then** the friend NPC moves to help them.
3. **Given** an NPC with a romance relationship, **When** the player interacts with the romantic partner, **Then** the NPC may react with jealousy or curiosity.

## Requirements

- **FR-001**: Every NPC has a name, age, role, and faction. Rows: `GAME-ASSET-CONTENT-NPC-PROFILES-R001`, `GAME-ASSET-CONTENT-NPC-PROFILES-R002`.
- **FR-002**: Every NPC has at least 2 personality traits. Rows: `GAME-ASSET-CONTENT-NPC-PROFILES-R003`, `GAME-ASSET-CONTENT-NPC-PROFILES-R004`.
- **FR-003**: Every NPC has a complete daily schedule covering all 4 time blocks. Rows: `GAME-ASSET-CONTENT-NPC-PROFILES-R005`, `GAME-ASSET-CONTENT-NPC-PROFILES-R006`.
- **FR-004**: Every NPC has at least one relationship defined. Rows: `GAME-ASSET-CONTENT-NPC-PROFILES-R007`, `GAME-ASSET-CONTENT-NPC-PROFILES-R008`.
- **FR-005**: Every NPC remembers player interactions with strength and type classification. Rows: `GAME-ASSET-CONTENT-NPC-PROFILES-R009`, `GAME-ASSET-CONTENT-NPC-PROFILES-R010`.
- **FR-006**: NPC mood changes based on events, relationships, and time of day. Rows: `GAME-ASSET-CONTENT-NPC-PROFILES-R011`, `GAME-ASSET-CONTENT-NPC-PROFILES-R012`.
- **FR-007**: NPCs with matching behavioral patterns socialize when in proximity. Rows: `GAME-ASSET-CONTENT-NPC-PROFILES-R013`, `GAME-ASSET-CONTENT-NPC-PROFILES-R014`.

## Content structure (templates to be created)

### NPC Profile template (`data/content/npc-profiles/{npc_id}.json`)

```json
{
  "npcId": "npc_mrs_johnson",
  "name": "Mrs. Eleanor Johnson",
  "age": 67,
  "role": "Grocery Shop Owner",
  "faction": "faction_civilians",
  "baseEmotion": "neutral",
  "personality": ["kind", "talkative", "gossip"],
  "mood": {
    "current": "neutral",
    "modifiers": {},
    "decayRate": 0.1
  },
  "schedule": {
    "morning": { "start": "06:00", "end": "12:00", "activities": [
      { "time": "06:00", "action": "wake_up", "location": "home" },
      { "time": "06:30", "action": "eat_breakfast", "location": "home" },
      { "time": "07:00", "action": "commute", "destination": "shop" },
      { "time": "07:30", "action": "open_shop", "location": "shop" },
      { "time": "08:00", "action": "work_shop", "location": "shop" }
    ]},
    "afternoon": { "start": "12:00", "end": "18:00", "activities": [
      { "time": "12:00", "action": "lunch_break", "location": "shop" },
      { "time": "12:30", "action": "socialize", "target": "npc_fellow_merchant" },
      { "time": "13:00", "action": "work_shop", "location": "shop" }
    ]},
    "evening": { "start": "18:00", "end": "22:00", "activities": [
      { "time": "18:00", "action": "close_shop", "location": "shop" },
      { "time": "18:30", "action": "commute", "destination": "home" },
      { "time": "19:00", "action": "eat_dinner", "location": "home" },
      { "time": "20:00", "action": "watch_tv", "location": "home" }
    ]},
    "night": { "start": "22:00", "end": "06:00", "activities": [
      { "time": "22:00", "action": "rest", "location": "home" },
      { "time": "22:30", "action": "sleep", "location": "home" }
    ]}
  },
  "relationships": [
    {
      "npcId": "npc_fellow_merchant",
      "type": "friendship",
      "strength": 0.7,
      "notes": "Shop owners on the same street. Share gossip."
    },
    {
      "npcId": "npc_mechanic",
      "type": "professional",
      "strength": 0.3,
      "notes": "Machines get repaired by him."
    }
  ],
  "memory": {
    "playerInteractions": [],
    "npcInteractions": [],
    "significantEvents": []
  },
  "behaviors": [
    { "type": "shopping", "frequency": 0.2, "preferredStores": ["shop_grocery", "shop_market"] },
    { "type": "socializing", "frequency": 0.3, "preferredGroups": ["npc_fellow_merchant"] }
  ],
  "homeLocation": { "zone": "zone_residential_03", "position": { "x": 220, "y": 105, "z": 0 } },
  "shopLocation": { "zone": "zone_commercial_downtown", "position": { "x": 150, "y": 82, "z": 0 } }
}
```

---

## NPC Examples with Full Profiles

### NPC 1: Mrs. Eleanor Johnson (Civilian — Grocer)

```json
{
  "npcId": "npc_mrs_johnson",
  "name": "Mrs. Eleanor Johnson",
  "age": 67,
  "role": "Grocery Shop Owner",
  "faction": "faction_civilians",
  "baseEmotion": "neutral",
  "personality": ["kind", "talkative", "gossip", "honest"],
  "mood": {
    "current": "neutral",
    "modifiers": {
      "festival": { "shift": 0.2, "emotion": "happy" },
      "crime_nearby": { "shift": -0.3, "emotion": "scared" },
      "player_helped": { "shift": 0.2, "emotion": "happy" }
    },
    "decayRate": 0.1
  },
  "schedule": {
    "morning": {
      "start": "06:00",
      "end": "12:00",
      "activities": [
        { "time": "06:00", "action": "wake_up", "location": "home" },
        { "time": "06:30", "action": "eat_breakfast", "location": "home" },
        { "time": "07:00", "action": "commute", "destination": "shop" },
        { "time": "07:30", "action": "open_shop", "location": "shop" },
        { "time": "08:00", "action": "work_shop", "location": "shop" }
      ]
    },
    "afternoon": {
      "start": "12:00",
      "end": "18:00",
      "activities": [
        { "time": "12:00", "action": "lunch_break", "location": "shop" },
        { "time": "12:30", "action": "socialize", "target": "npc_fellow_merchant" },
        { "time": "13:00", "action": "work_shop", "location": "shop" }
      ]
    },
    "evening": {
      "start": "18:00",
      "end": "22:00",
      "activities": [
        { "time": "18:00", "action": "close_shop", "location": "shop" },
        { "time": "18:30", "action": "commute", "destination": "home" },
        { "time": "19:00", "action": "eat_dinner", "location": "home" },
        { "time": "20:00", "action": "watch_tv", "location": "home" }
      ]
    },
    "night": {
      "start": "22:00",
      "end": "06:00",
      "activities": [
        { "time": "22:00", "action": "rest", "location": "home" },
        { "time": "22:30", "action": "sleep", "location": "home" }
      ]
    }
  },
  "relationships": [
    {
      "npcId": "npc_fellow_merchant",
      "type": "friendship",
      "strength": 0.7,
      "notes": "Shop owners on the same street. Share gossip."
    },
    {
      "npcId": "npc_grandpa_mike",
      "type": "friendship",
      "strength": 0.8,
      "notes": "Old friend. Delivers groceries to him daily."
    },
    {
      "npcId": "npc_mechanic",
      "type": "professional",
      "strength": 0.3,
      "notes": "Refrigerator repairs."
    }
  ],
  "memory": {
    "playerInteractions": [],
    "npcInteractions": [],
    "significantEvents": []
  },
  "behaviors": [
    { "type": "shopping", "frequency": 0.2, "preferredStores": ["shop_grocery", "shop_market"] },
    { "type": "socializing", "frequency": 0.3, "preferredGroups": ["npc_fellow_merchant", "npc_grandpa_mike"] }
  ],
  "homeLocation": { "zone": "zone_residential_03", "position": { "x": 220, "y": 105, "z": 0 } },
  "shopLocation": { "zone": "zone_commercial_downtown", "position": { "x": 150, "y": 82, "z": 0 } }
}
```

### NPC 2: Officer Marcus Webb (Guard)

```json
{
  "npcId": "npc_officer_webb",
  "name": "Officer Marcus Webb",
  "age": 42,
  "role": "Patrol Officer",
  "faction": "faction_police",
  "baseEmotion": "neutral",
  "personality": ["brave", "honest", "curious"],
  "mood": {
    "current": "neutral",
    "modifiers": {
      "crime_in_progress": { "shift": -0.4, "emotion": "angry" },
      "civilian_in_distress": { "shift": 0.1, "emotion": "neutral" },
      "player_helped": { "shift": 0.3, "emotion": "happy" }
    },
    "decayRate": 0.15
  },
  "schedule": {
    "morning": {
      "start": "06:00",
      "end": "12:00",
      "activities": [
        { "time": "05:30", "action": "wake_up", "location": "home" },
        { "time": "06:00", "action": "commute", "destination": "police_station" },
        { "time": "07:00", "action": "briefing", "location": "police_station" },
        { "time": "08:00", "action": "patrol", "zone": "zone_residential_02" }
      ]
    },
    "afternoon": {
      "start": "12:00",
      "end": "18:00",
      "activities": [
        { "time": "12:00", "action": "lunch_break", "location": "police_station" },
        { "time": "13:00", "action": "patrol", "zone": "zone_commercial_downtown" },
        { "time": "15:00", "action": "paperwork", "location": "police_station" }
      ]
    },
    "evening": {
      "start": "18:00",
      "end": "22:00",
      "activities": [
        { "time": "18:00", "action": "commute", "destination": "home" },
        { "time": "19:00", "action": "dinner", "location": "home" },
        { "time": "20:00", "action": "rest", "location": "home" }
      ]
    },
    "night": {
      "start": "22:00",
      "end": "06:00",
      "activities": [
        { "time": "22:00", "action": "sleep", "location": "home" }
      ]
    }
  },
  "relationships": [
    {
      "npcId": "npc_partner_davis",
      "type": "friendship",
      "strength": 0.9,
      "notes": "Patner officer. Works the same shift. Trusts them completely."
    },
    {
      "npcId": "npc_chief_hall",
      "type": "professional",
      "strength": 0.6,
      "notes": "Direct supervisor. Respected but tense."
    },
    {
      "npcId": "npc_mrs_johnson",
      "type": "friendship",
      "strength": 0.4,
      "notes": "Regular from the neighborhood. Checks on her shop."
    }
  ],
  "memory": {
    "playerInteractions": [],
    "npcInteractions": [],
    "significantEvents": []
  },
  "behaviors": [
    { "type": "commuting", "frequency": 0.5, "route": "home_police_station" },
    { "type": "socializing", "frequency": 0.1, "preferredGroups": ["npc_partner_davis"] }
  ],
  "homeLocation": { "zone": "zone_residential_02", "position": { "x": 100, "y": 200, "z": 0 } },
  "workLocation": { "zone": "zone_civic_police", "position": { "x": 50, "y": 50, "z": 0 } }
}
```

### NPC 3: Lena Torres (Criminal — Fence)

```json
{
  "npcId": "npc_leena_torres",
  "name": "Lena Torres",
  "age": 29,
  "role": "Underground Fence",
  "faction": "faction_underground",
  "baseEmotion": "suspicious",
  "personality": ["cunning", "greedy", "brave"],
  "mood": {
    "current": "suspicious",
    "modifiers": {
      "police_nearby": { "shift": -0.3, "emotion": "scared" },
      "big_deal": { "shift": 0.2, "emotion": "happy" },
      "player_helped": { "shift": 0.1, "emotion": "suspicious" }
    },
    "decayRate": 0.2
  },
  "schedule": {
    "morning": {
      "start": "06:00",
      "end": "12:00",
      "activities": [
        { "time": "09:00", "action": "wake_up", "location": "safehouse" },
        { "time": "09:30", "action": "eat", "location": "safehouse" },
        { "time": "10:00", "action": "commute", "destination": "underground_market" }
      ]
    },
    "afternoon": {
      "start": "12:00",
      "end": "18:00",
      "activities": [
        { "time": "12:00", "action": "work_shop", "location": "underground_market" },
        { "time": "14:00", "action": "socialize", "target": "npc_shady_contact" }
      ]
    },
    "evening": {
      "start": "18:00",
      "end": "22:00",
      "activities": [
        { "time": "18:00", "action": "commute", "destination": "underground_bunker" },
        { "time": "19:00", "action": "work_shop", "location": "underground_bunker" }
      ]
    },
    "night": {
      "start": "22:00",
      "end": "06:00",
      "activities": [
        { "time": "22:00", "action": "rest", "location": "safehouse" },
        { "time": "01:00", "action": "sleep", "location": "safehouse" }
      ]
    }
  },
  "relationships": [
    {
      "npcId": "npc_shady_contact",
      "type": "professional",
      "strength": 0.8,
      "notes": "Primary informant. Shares intelligence for a cut."
    },
    {
      "npcId": "npc_rival_fence",
      "type": "rivalry",
      "strength": 0.6,
      "notes": "Competes for the same货源. Undercutting each other."
    },
    {
      "npcId": "npc_younger_sister",
      "type": "family",
      "strength": 0.95,
      "notes": "Keeps her far from the underworld. Sends money secretly."
    }
  ],
  "memory": {
    "playerInteractions": [],
    "npcInteractions": [],
    "significantEvents": []
  },
  "behaviors": [
    { "type": "shopping", "frequency": 0.1, "preferredStores": ["shop_black_market"] },
    { "type": "socializing", "frequency": 0.2, "preferredGroups": ["npc_shady_contact", "npc_underground_thugs"] }
  ],
  "homeLocation": { "zone": "zone_underground_bunker", "position": { "x": -50, "y": -30, "z": 0 } },
  "workLocation": { "zone": "zone_underground_market", "position": { "x": -200, "y": -150, "z": 0 } }
}
```

### NPC 4: Dr. Sofia Ramirez (Specialist — Surgeon)

```json
{
  "npcId": "npc_dr_ramirez",
  "name": "Dr. Sofia Ramirez",
  "age": 38,
  "role": "Field Surgeon",
  "faction": "faction_medical",
  "baseEmotion": "neutral",
  "personality": ["brave", "honest", "curious"],
  "mood": {
    "current": "neutral",
    "modifiers": {
      "emergency": { "shift": 0.2, "emotion": "neutral" },
      "saved_life": { "shift": 0.3, "emotion": "happy" },
      "patient_lost": { "shift": -0.4, "emotion": "sad" }
    },
    "decayRate": 0.05
  },
  "schedule": {
    "morning": {
      "start": "06:00",
      "end": "12:00",
      "activities": [
        { "time": "05:00", "action": "wake_up", "location": "hospital" },
        { "time": "05:30", "action": "medical_review", "location": "hospital" },
        { "time": "06:00", "action": "surgery", "location": "hospital" }
      ]
    },
    "afternoon": {
      "start": "12:00",
      "end": "18:00",
      "activities": [
        { "time": "12:00", "action": "consultation", "location": "hospital" },
        { "time": "14:00", "action": "field_mission", "location": "quarantine_zone" }
      ]
    },
    "evening": {
      "start": "18:00",
      "end": "22:00",
      "activities": [
        { "time": "18:00", "action": "paperwork", "location": "hospital" },
        { "time": "19:00", "action": "dinner", "location": "hospital_staff_quarters" }
      ]
    },
    "night": {
      "start": "22:00",
      "end": "06:00",
      "activities": [
        { "time": "22:00", "action": "rest", "location": "hospital_staff_quarters" },
        { "time": "23:00", "action": "sleep", "location": "hospital_staff_quarters" }
      ]
    }
  },
  "relationships": [
    {
      "npcId": "npc_nurse_chen",
      "type": "friendship",
      "strength": 0.8,
      "notes": "Head nurse. Close friend. Works long shifts together."
    },
    {
      "npcId": "npc_merchant_grocer",
      "type": "professional",
      "strength": 0.4,
      "notes": "Supplies medical-grade materials occasionally."
    },
    {
      "npcId": "npc_officer_webb",
      "type": "professional",
      "strength": 0.5,
      "notes": "Police liaison for medical emergencies."
    }
  ],
  "memory": {
    "playerInteractions": [],
    "npcInteractions": [],
    "significantEvents": []
  },
  "behaviors": [
    { "type": "working", "frequency": 0.8, "preferredLocations": ["hospital", "quarantine_zone"] },
    { "type": "socializing", "frequency": 0.1, "preferredGroups": ["npc_nurse_chen"] }
  ],
  "homeLocation": { "zone": "zone_medical_quarter", "position": { "x": 500, "y": 300, "z": 0 } },
  "workLocation": { "zone": "zone_medical_quarter", "position": { "x": 510, "y": 290, "z": 0 } }
}
```

### NPC 5: Jimmy "Wrench" O'Connor (Worker — Mechanic)

```json
{
  "npcId": "npc_mechanic",
  "name": "Jimmy O'Connor",
  "age": 35,
  "role": "Auto Mechanic",
  "faction": "faction_mechanics",
  "baseEmotion": "happy",
  "personality": ["friendly", "greedy", "honest"],
  "mood": {
    "current": "happy",
    "modifiers": {
      "busy_shop": { "shift": 0.1, "emotion": "happy" },
      "difficult_customer": { "shift": -0.2, "emotion": "angry" },
      "big_order": { "shift": 0.3, "emotion": "happy" }
    },
    "decayRate": 0.12
  },
  "schedule": {
    "morning": {
      "start": "06:00",
      "end": "12:00",
      "activities": [
        { "time": "06:30", "action": "wake_up", "location": "home" },
        { "time": "07:00", "action": "commute", "destination": "workshop" },
        { "time": "07:30", "action": "open_workshop", "location": "workshop" },
        { "time": "08:00", "action": "repair_work", "location": "workshop" }
      ]
    },
    "afternoon": {
      "start": "12:00",
      "end": "18:00",
      "activities": [
        { "time": "12:00", "action": "lunch_break", "location": "workshop" },
        { "time": "12:30", "action": "socialize", "target": "npc_fellow_mechanic" },
        { "time": "13:00", "action": "repair_work", "location": "workshop" }
      ]
    },
    "evening": {
      "start": "18:00",
      "end": "22:00",
      "activities": [
        { "time": "18:00", "action": "close_workshop", "location": "workshop" },
        { "time": "18:30", "action": "commute", "destination": "home" },
        { "time": "19:00", "action": "dinner", "location": "home" },
        { "time": "20:00", "action": "rest", "location": "home" }
      ]
    },
    "night": {
      "start": "22:00",
      "end": "06:00",
      "activities": [
        { "time": "22:00", "action": "sleep", "location": "home" }
      ]
    }
  },
  "relationships": [
    {
      "npcId": "npc_fellow_mechanic",
      "type": "friendship",
      "strength": 0.7,
      "notes": "Neighbor mechanic. Sometimes shares tools."
    },
    {
      "npcId": "npc_mrs_johnson",
      "type": "professional",
      "strength": 0.3,
      "notes": "Refrigerator and shop equipment repairs."
    },
    {
      "npcId": "npc_civilian_commuter",
      "type": "professional",
      "strength": 0.2,
      "notes": "Regular customer. Car needs frequent repairs."
    }
  ],
  "memory": {
    "playerInteractions": [],
    "npcInteractions": [],
    "significantEvents": []
  },
  "behaviors": [
    { "type": "working", "frequency": 0.8, "preferredLocations": ["workshop"] },
    { "type": "shopping", "frequency": 0.15, "preferredStores": ["shop_parts", "shop_tools"] },
    { "type": "socializing", "frequency": 0.1, "preferredGroups": ["npc_fellow_mechanic"] }
  ],
  "homeLocation": { "zone": "zone_industrial_02", "position": { "x": 350, "y": 180, "z": 0 } },
  "workLocation": { "zone": "zone_industrial_02", "position": { "x": 360, "y": 170, "z": 0 } }
}
```

### NPC 6: Sarah Chen (Civilian — Journalist)

```json
{
  "npcId": "npc_sarah_chen",
  "name": "Sarah Chen",
  "age": 32,
  "role": "Investigative Journalist",
  "faction": "faction_media",
  "baseEmotion": "neutral",
  "personality": ["curious", "honest", "brave"],
  "mood": {
    "current": "neutral",
    "modifiers": {
      "story_breaking": { "shift": 0.3, "emotion": "happy" },
      "threatened": { "shift": -0.3, "emotion": "scared" },
      "source_provided": { "shift": 0.2, "emotion": "happy" }
    },
    "decayRate": 0.08
  },
  "schedule": {
    "morning": {
      "start": "06:00",
      "end": "12:00",
      "activities": [
        { "time": "06:00", "action": "wake_up", "location": "apartment" },
        { "time": "06:30", "action": "read_news", "location": "apartment" },
        { "time": "07:00", "action": "commute", "destination": "newsroom" },
        { "time": "08:30", "action": "source_interview", "location": "newsroom" }
      ]
    },
    "afternoon": {
      "start": "12:00",
      "end": "18:00",
      "activities": [
        { "time": "12:00", "action": "lunch_break", "location": "newsroom" },
        { "time": "13:00", "action": "field_research", "location": "zone_commercial_downtown" },
        { "time": "15:00", "action": "write_article", "location": "newsroom" }
      ]
    },
    "evening": {
      "start": "18:00",
      "end": "22:00",
      "activities": [
        { "time": "18:00", "action": "commute", "destination": "apartment" },
        { "time": "19:00", "action": "research_online", "location": "apartment" },
        { "time": "21:00", "action": "socialize", "target": "npc_editor_boss" }
      ]
    },
    "night": {
      "start": "22:00",
      "end": "06:00",
      "activities": [
        { "time": "22:00", "action": "rest", "location": "apartment" },
        { "time": "23:00", "action": "sleep", "location": "apartment" }
      ]
    }
  },
  "relationships": [
    {
      "npcId": "npc_editor_boss",
      "type": "professional",
      "strength": 0.8,
      "notes": "Editor-in-chief. Trusts her assignments but pushes hard deadlines."
    },
    {
      "npcId": "npc_mechanic",
      "type": "friendship",
      "strength": 0.4,
      "notes": "Met through a story about auto theft. Friendly rivalry."
    },
    {
      "npcId": "npc_criminal_thug",
      "type": "rivalry",
      "strength": 0.3,
      "notes": "Investigating gang activity. They don't like her."
    }
  ],
  "memory": {
    "playerInteractions": [],
    "npcInteractions": [],
    "significantEvents": []
  },
  "behaviors": [
    { "type": "working", "frequency": 0.7, "preferredLocations": ["newsroom", "field_locations"] },
    { "type": "socializing", "frequency": 0.2, "preferredGroups": ["npc_editor_boss"] },
    { "type": "shopping", "frequency": 0.1, "preferredStores": ["shop_books", "shop_tech"] }
  ],
  "homeLocation": { "zone": "zone_commercial_downtown", "position": { "x": 350, "y": 100, "z": 0 } },
  "workLocation": { "zone": "zone_journalist_office", "position": { "x": 360, "y": 90, "z": 0 } }
}
```

### NPC 7: Mr. Henderson (Official — Clerk)

```json
{
  "npcId": "npc_clerk_henderson",
  "name": "Robert Henderson",
  "age": 54,
  "role": "City Services Clerk",
  "faction": "faction_government",
  "baseEmotion": "neutral",
  "personality": ["honest", "timid", "friendly"],
  "mood": {
    "current": "neutral",
    "modifiers": {
      "long_queue": { "shift": -0.3, "emotion": "bored" },
      "helpful_customer": { "shift": 0.2, "emotion": "happy" },
      "angry_customer": { "shift": -0.4, "emotion": "scared" }
    },
    "decayRate": 0.06
  },
  "schedule": {
    "morning": {
      "start": "06:00",
      "end": "12:00",
      "activities": [
        { "time": "06:00", "action": "wake_up", "location": "apartment" },
        { "time": "06:30", "action": "eat_breakfast", "location": "apartment" },
        { "time": "07:00", "action": "commute", "destination": "city_hall" },
        { "time": "08:00", "action": "process_form", "location": "city_hall" }
      ]
    },
    "afternoon": {
      "start": "12:00",
      "end": "18:00",
      "activities": [
        { "time": "12:00", "action": "lunch_break", "location": "city_hall" },
        { "time": "13:00", "action": "process_form", "location": "city_hall" },
        { "time": "16:00", "action": "file_documents", "location": "city_hall" }
      ]
    },
    "evening": {
      "start": "18:00",
      "end": "22:00",
      "activities": [
        { "time": "18:00", "action": "commute", "destination": "apartment" },
        { "time": "19:00", "action": "dinner", "location": "apartment" },
        { "time": "20:00", "action": "read", "location": "apartment" }
      ]
    },
    "night": {
      "start": "22:00",
      "end": "06:00",
      "activities": [
        { "time": "22:00", "action": "rest", "location": "apartment" },
        { "time": "22:30", "action": "sleep", "location": "apartment" }
      ]
    }
  },
  "relationships": [
    {
      "npcId": "npc_officer_webb",
      "type": "professional",
      "strength": 0.5,
      "notes": "Processes police-related paperwork regularly."
    },
    {
      "npcId": "npc_dr_ramirez",
      "type": "professional",
      "strength": 0.3,
      "notes": "Medical facility permits and registrations."
    }
  ],
  "memory": {
    "playerInteractions": [],
    "npcInteractions": [],
    "significantEvents": []
  },
  "behaviors": [
    { "type": "working", "frequency": 0.9, "preferredLocations": ["city_hall"] },
    { "type": "socializing", "frequency": 0.05, "preferredGroups": [] },
    { "type": "resting", "frequency": 0.05, "preferredLocations": ["apartment"] }
  ],
  "homeLocation": { "zone": "zone_civic_government", "position": { "x": 80, "y": 80, "z": 0 } },
  "workLocation": { "zone": "zone_civic_government", "position": { "x": 70, "y": 70, "z": 0 } }
}
```

## NPC Mood System

Mood is a dynamic value affected by:
1. **Time of day** — sleep deprivation reduces mood
2. **Nearby events** — crime nearby reduces mood, festivals boost it
3. **Player interactions** — positive actions boost, negative actions reduce
4. **Relationship status** — good relationships provide mood buffers
5. **Memory decay** — past events lose their influence over time

```
moodValue = baseMood
          + timeDecay × hoursSinceLastEvent
          + playerInteraction × strength × sign
          + relationshipBuffer × relationshipStrength
          + globalEvent × eventIntensity
```

## Memory System

Memory entries store:
- `event` — what happened (e.g., "player_helped", "player_stole")
- `strength` — how impactful (0.0–1.0)
- `timestamp` — when it happened
- `duration` — how long the memory persists (in game hours)
- `influences` — what behaviors/dialogue it affects

## NPC Profile JSON Schema (summary)

```json
{
  "type": "object",
  "required": ["npcId", "name", "age", "role", "faction", "personality", "schedule"],
  "properties": {
    "npcId": { "type": "string", "pattern": "^npc_[a-z_]+" },
    "name": { "type": "string", "minLength": 1 },
    "age": { "type": "integer", "minimum": 16, "maximum": 100 },
    "role": { "type": "string", "minLength": 1 },
    "faction": { "type": "string", "pattern": "^faction_[a-z_]+" },
    "baseEmotion": { "type": "string", "enum": ["happy", "angry", "sad", "neutral", "scared", "surprised", "suspicious", "bored"] },
    "personality": { "type": "array", "items": { "type": "string" }, "minItems": 2 },
    "mood": { "type": "object" },
    "schedule": { "type": "object" },
    "relationships": { "type": "array", "items": { "type": "object" }, "minItems": 1 },
    "memory": { "type": "object" },
    "behaviors": { "type": "array", "items": { "type": "object" } },
    "homeLocation": { "type": "object" },
    "workLocation": { "type": "object" }
  }
}
```
