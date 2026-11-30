# GAME-ASSET-CONTENT-DIALOGUE — Dialogue trees and NPC speech data-driven assets

Owner: arbora-city.
Cross-repo IDs: `CITY-KIT-R001` (kit palette), `GAME-ASSET-MISSIONS-R001` (parent missions spec), `CONN-BLENDER-CONNECTOR-CONTENT-R008` (Blender review).
Public provenance: this specification.

## Outcome

This document defines the complete dialogue system — all dialogue topics, emotion states, response types, dialogue tree structures, voice line metadata, and reputation-based dialogue variation — as structured JSON-driven assets. NPCs speak with personality, react to player reputation, and transition between emotion states based on context.

## Asset Categories

| Category | Count | Description |
|----------|-------|-------------|
| `dialogue.topic` | 10 | greeting, shop, warning, story, idle, combat, distress, farewell, emotion, special-event |
| `dialogue.emotion` | 8 | happy, angry, sad, neutral, scared, surprised, suspicious, bored |
| `dialogue.response` | 10 | affirm, deny, ask, warn, joke, threaten, explain, silence, deflect, escalate |
| `npc.type` | 7 | merchant, guard, civilian, official, criminal, worker, specialist |
| `npc.emotion-transition` | variable | Defined per NPC by dialogue topics and triggers |
| `voice.line` | variable | Each dialogue line has voice ID, emotion, and distance metadata |
| `reputation.effect` | variable | Dialogue changes based on player reputation with factions |

### Dialogue Topics Reference

| Topic | Description | Common NPC Types | Context |
|-------|-------------|-----------------|---------|
| `greeting` | Initial hello and acknowledgment | All types | On approach / spawn |
| `shop` | Merchandise, buying, selling | merchant, specialist | In shop zones |
| `warning` | Danger alerts, warnings | guard, civilian, official | During combat/distress |
| `story` | Backstory, gossip, lore | civilian, specialist, criminal | When trust is built |
| `idle` | Ambient, random comments | All types | During idle moments |
| `combat` | Battle cries, threats, calls for help | guard, criminal, worker | During fight |
| `distress` | Calls for help, panic messages | civilian, official, worker | Under threat |
| `farewell` | Goodbye, parting words | All types | On departure |
| `emotion` | Reactions to player actions | All types | Dynamic responses |
| `special-event` | Festival, crime, weather reactions | All types | During world events |

### Emotion States Reference

| Emotion | Description | Visual Cue | Speech Speed | Volume |
|---------|-------------|-----------|-------------|--------|
| `happy` | Pleased, content, friendly | Smile, relaxed posture | Normal | Normal |
| `angry` | Irritated, hostile, aggressive | Frown, tense stance | Fast | Loud |
| `sad` | Depressed, crying, defeated | Slumped, tearful | Slow | Quiet |
| `neutral` | Default state, nothing notable | Neutral expression | Normal | Normal |
| `scared` | Frightened, panicked, fleeing | Wide eyes, trembling | Very fast | Variable |
| `surprised` | Shocked, startled, amazed | Eyes wide, gasp | Fast | Loud |
| `suspicious` | Wary, doubtful, cautious | Narrowed eyes, head tilt | Slow-normal | Quiet |
| `bored` | Uninterested, sleepy, monotonous | Yawn, drooping | Slow | Quiet |

### Response Types Reference

| Type | Description | Typical Emotion | Use Case |
|------|-------------|----------------|----------|
| `affirm` | Agreement, yes, positive response | happy, neutral | Confirming plans, agreeing |
| `deny` | Refusal, no, negative response | angry, neutral | Declining requests |
| `ask` | Question, seeking information | curious, suspicious | Player inquiry |
| `warn` | Alert about danger, caution | scared, suspicious | Threat warnings |
| `joke` | Humor, lighthearted banter | happy, bored | Idle chatter |
| `threaten` | Intimidation, hostile language | angry, aggressive | Combat / conflict |
| `explain` | Detailed information, lore | neutral, happy | Story / worldbuilding |
| `silence` | No words, gesture-based | sad, scared, angry | Emotional states |
| `deflect` | Avoiding the topic, changing subject | suspicious, bored | Privacy / secrets |
| `escalate` | Increasing tension, provocation | angry, scared | Combat triggers |

### NPC Types Reference

| Type | Default Emotion | Shop Behavior | Combat Behavior | Social Behavior |
|------|----------------|--------------|----------------|----------------|
| `merchant` | happy | Sells items, haggles | Flees, calls guards | Friendly to regulars |
| `guard` | neutral | — | Attacks threat, arrests | Authoritative, firm |
| `civilian` | neutral | Buys basic items | Panics, flees | Gossips, friendly |
| `official` | neutral | Provides services | Calls backup, defends | Formal, procedural |
| `criminal` | suspicious | Black market trades | Fights back, flees | Secretive, wary |
| `worker` | bored | — | Drops tools, flees | Complains about work |
| `specialist` | happy | Provides special items | Calls for help, defends | Knowledgeable, helpful |

## User Scenarios & Testing

### User Story 1 — An NPC greets the player

A player approaches an NPC and receives a contextually appropriate greeting.

**Acceptance Scenarios**:

1. **Given** a player approaches a merchant NPC in a shop zone, **When** the dialogue triggers, **Then** the NPC uses a `greeting` topic with `happy` emotion and shop-related dialogue options.
2. **Given** a player approaches a guard NPC in a restricted zone, **When** the dialogue triggers, **Then** the NPC uses a `greeting` topic with `neutral` or `suspicious` emotion and asks for identification.
3. **Given** a player with negative reputation approaches any NPC, **When** the dialogue triggers, **Then** the greeting reflects the player's standing (e.g., `suspicious` or `angry` emotion).

### User Story 2 — Dialogue trees branch based on emotion

An NPC transitions through emotion states during conversation.

**Acceptance Scenarios**:

1. **Given** a dialogue tree with 5+ branches, **When** the player selects an `angry` response, **Then** the NPC's emotion transitions to `suspicious` or `angry` and subsequent dialogue reflects this.
2. **Given** a dialogue tree, **When** the player selects a `joke` response, **Then** the NPC transitions to `happy` emotion and may respond with a joke.
3. **Given** a distressed NPC, **When** the player offers help, **Then** the NPC transitions from `scared` to `happy` emotion and shares information.

### User Story 3 — Reputation affects dialogue

Player reputation with factions changes what NPCs say.

**Acceptance Scenarios**:

1. **Given** a player with `faction_medical: 50` reputation, **When** approaching Dr. Ramirez, **Then** the NPC greets them by name and offers special dialogue.
2. **Given** a player with `faction_police: -30` reputation, **When** approaching a guard, **Then** the NPC responds with hostility and threats.
3. **Given** a neutral reputation, **When** approaching any NPC, **Then** the NPC uses generic greeting dialogue with `neutral` emotion.

## Requirements

- **FR-001**: Every NPC type has dialogue for all 10 topics. Rows: `GAME-ASSET-CONTENT-DIALOGUE-R001`, `GAME-ASSET-CONTENT-DIALOGUE-R002`.
- **FR-002**: Every NPC dialogue includes at least 5 emotion transitions. Rows: `GAME-ASSET-CONTENT-DIALOGUE-R003`, `GAME-ASSET-CONTENT-DIALOGUE-R004`.
- **FR-003**: Every dialogue line has voice ID, emotion, and distance metadata. Rows: `GAME-ASSET-CONTENT-DIALOGUE-R005`, `GAME-ASSET-CONTENT-DIALOGUE-R006`.
- **FR-004**: Every NPC type has at least 5 branching dialogue paths. Rows: `GAME-ASSET-CONTENT-DIALOGUE-R007`, `GAME-ASSET-CONTENT-DIALOGUE-R008`.
- **FR-005**: Dialogue varies based on player reputation thresholds. Rows: `GAME-ASSET-CONTENT-DIALOGUE-R009`, `GAME-ASSET-CONTENT-DIALOGUE-R010`.
- **FR-006**: Emotion transitions are well-defined — each transition has a trigger condition and resulting emotion. Rows: `GAME-ASSET-CONTENT-DIALOGUE-R011`, `GAME-ASSET-CONTENT-DIALOGUE-R012`.
- **FR-007**: Dialogue trees terminate — every path either ends at a terminal node or loops back to a valid topic. Rows: `GAME-ASSET-CONTENT-DIALOGUE-R013`, `GAME-ASSET-CONTENT-DIALOGUE-R014`.

## Dialogue Tree Structure

```
                    ┌─────────────┐
                    │  root (npc)  │
                    └──────┬──────┘
                           │
                    ┌──────▼──────┐
                    │  greeting   │── emotion: neutral
                    └──────┬──────┘
                           │
              ┌────────────┼────────────┐
              ▼            ▼            ▼
        ┌──────────┐ ┌──────────┐ ┌──────────┐
        │  shop    │ │  story   │ │  idle    │
        │  happy   │ │  neutral │ │  bored   │
        └────┬─────┘ └────┬─────┘ └────┬─────┘
             │             │             │
        ┌────▼───┐    ┌────▼───┐    ┌────▼────┐
        │affirm │   │explain │   │  joke   │
        │  happy│   │neutral │   │  happy  │
        └────────┘    └────────┘    └────────┘
```

Structure: `root (npc) → topic → response → next-topic → emotion state`.

## Voice Line Metadata

Every dialogue line carries voice metadata for audio engine integration:

```json
{
  "voiceId": "voice_mrs_johnson_001",
  "emotion": "happy",
  "distance": { "min": 0.5, "max": 10.0, "attenuation": 0.8 },
  "pitchVariation": { "min": 0.9, "max": 1.1 },
  "speedVariation": { "min": 0.85, "max": 1.15 }
}
```

## Reputation Effects Table

| Reputation Range | NPC Reaction | Emotion Shift | Dialogue Modifier |
|-----------------|-------------|---------------|-------------------|
| ≥ 50 | Friendly, welcoming | +happy | Unlock friendly dialogue |
| 25–49 | Polite, standard | neutral | No change |
| 0–24 | Cautious, formal | +suspicious | Slightly guarded dialogue |
| -25–-1 | Wary, dismissive | +suspicious/angry | Shorter responses |
| ≤ -25 | Hostile, aggressive | +angry | Threats, calls for help |
| ≤ -50 | Violent, attacking | +angry/scared | Combat dialogue may trigger |

---

## Content structure (templates to be created)

### Dialogue NPC template (`data/content/dialogue/{npc_id}.json`)

```json
{
  "npcId": "npc_mrs_johnson",
  "npcType": "civilian",
  "baseEmotion": "neutral",
  "voiceProfile": {
    "voiceId": "voice_mrs_johnson",
    "pitchRange": { "min": 380, "max": 450 },
    "speedRange": { "min": 0.9, "max": 1.0 }
  },
  "personality": ["kind", "talkative", "gossip"],
  "topics": [],
  "emotionTransitions": [],
  "reputationOverrides": []
}
```

---

## Example Dialogue Trees by NPC Type (7 types, 5+ branches each)

### NPC Type 1: Merchant

```json
{
  "npcId": "npc_merchant_grocer",
  "npcType": "merchant",
  "baseEmotion": "happy",
  "voiceProfile": {
    "voiceId": "voice_merchant_grocer",
    "pitchRange": { "min": 300, "max": 400 },
    "speedRange": { "min": 0.95, "max": 1.1 }
  },
  "personality": ["friendly", "greedy", "chatty"],
  "topics": [
    {
      "id": "topic_greeting",
      "type": "greeting",
      "emotions": {
        "default": "happy",
        "highRep": "happy",
        "lowRep": "suspicious"
      },
      "lines": [
        {
          "text": "Well hello there! Welcome to Fresh Mart!",
          "voiceId": "voice_merchant_grocer_01",
          "emotion": "happy",
          "distance": { "min": 0.5, "max": 8.0, "attenuation": 0.7 },
          "branch": "topic_shop"
        },
        {
          "text": "What do you want? I'm busy.",
          "voiceId": "voice_merchant_grocer_02",
          "emotion": "suspicious",
          "distance": { "min": 0.5, "max": 8.0, "attenuation": 0.7 },
          "branch": "topic_shop"
        }
      ],
      "emotionTransition": {
        "from": "happy",
        "to": "happy",
        "trigger": "player_approached",
        "conditions": { "reputation_min": 0 }
      }
    },
    {
      "id": "topic_shop",
      "type": "shop",
      "emotions": { "default": "happy", "highRep": "happy", "lowRep": "angry" },
      "lines": [
        {
          "text": "We've got everything from fresh bread to survival kits. Check out the shelves!",
          "voiceId": "voice_merchant_grocer_03",
          "emotion": "happy",
          "distance": { "min": 0.5, "max": 5.0, "attenuation": 0.6 },
          "branch": "topic_shop_browse"
        }
      ],
      "emotionTransition": {
        "from": "happy",
        "to": "happy",
        "trigger": "shop_opened",
        "conditions": { "player_in_shop_zone": true }
      }
    },
    {
      "id": "topic_shop_browse",
      "type": "shop",
      "emotions": { "default": "happy" },
      "lines": [
        {
          "text": "The medkits are on aisle three. They're on sale this week!",
          "voiceId": "voice_merchant_grocer_04",
          "emotion": "happy",
          "distance": { "min": 0.5, "max": 5.0, "attenuation": 0.6 },
          "branch": "topic_shop_details"
        },
        {
          "text": "Looking for anything specific? I can point you to what you need.",
          "voiceId": "voice_merchant_grocer_05",
          "emotion": "happy",
          "distance": { "min": 0.5, "max": 5.0, "attenuation": 0.6 },
          "branch": "topic_shop_help"
        }
      ],
      "emotionTransition": {
        "from": "happy",
        "to": "happy",
        "trigger": "player_browsing",
        "conditions": {}
      }
    },
    {
      "id": "topic_shop_details",
      "type": "shop",
      "emotions": { "default": "happy" },
      "lines": [
        {
          "text": "Medkits heal basic wounds. For serious injuries, I've got advanced ones — but they'll cost you.",
          "voiceId": "voice_merchant_grocer_06",
          "emotion": "happy",
          "distance": { "min": 0.5, "max": 5.0, "attenuation": 0.6 },
          "branch": "topic_shop_bargain"
        }
      ],
      "emotionTransition": {
        "from": "happy",
        "to": "happy",
        "trigger": "player_asked_details",
        "conditions": {}
      }
    },
    {
      "id": "topic_shop_bargain",
      "type": "shop",
      "emotions": { "default": "happy", "highRep": "happy", "lowRep": "angry" },
      "lines": [
        {
          "text": "Tell you what — if you bring me some raw materials from the market, I'll give you a discount.",
          "voiceId": "voice_merchant_grocer_07",
          "emotion": "happy",
          "distance": { "min": 0.5, "max": 5.0, "attenuation": 0.6 },
          "branch": "topic_shop_quest"
        },
        {
          "text": "No haggling today. Prices are firm.",
          "voiceId": "voice_merchant_grocer_08",
          "emotion": "angry",
          "distance": { "min": 0.5, "max": 5.0, "attenuation": 0.6 },
          "branch": "topic_shop_firm"
        }
      ],
      "emotionTransition": {
        "from": "happy",
        "to": "happy",
        "trigger": "player_negotiated",
        "conditions": { "player_has_haggle_skill": true }
      }
    },
    {
      "id": "topic_shop_quest",
      "type": "shop",
      "emotions": { "default": "happy" },
      "lines": [
        {
          "text": "I need someone to pick up a supply order from the eastern warehouse. Good pay, of course.",
          "voiceId": "voice_merchant_grocer_09",
          "emotion": "happy",
          "distance": { "min": 0.5, "max": 5.0, "attenuation": 0.6 },
          "branch": null
        }
      ],
      "emotionTransition": {
        "from": "happy",
        "to": "happy",
        "trigger": "player_accepted_deal",
        "conditions": {}
      }
    },
    {
      "id": "topic_story",
      "type": "story",
      "emotions": { "default": "happy", "after_dark": "sad" },
      "lines": [
        {
          "text": "Oh, let me tell you about the old market! Used to be the best place in the city. Then those gangs moved in...",
          "voiceId": "voice_merchant_grocer_10",
          "emotion": "sad",
          "distance": { "min": 0.5, "max": 6.0, "attenuation": 0.5 },
          "branch": "topic_story_continued"
        }
      ],
      "emotionTransition": {
        "from": "happy",
        "to": "sad",
        "trigger": "story_shared",
        "conditions": { "player_trust_level": 3 }
      }
    },
    {
      "id": "topic_story_continued",
      "type": "story",
      "emotions": { "default": "sad" },
      "lines": [
        {
          "text": "My husband ran this store back in the day. He believed everyone deserved fair prices. Shame how things turned out.",
          "voiceId": "voice_merchant_grocer_11",
          "emotion": "sad",
          "distance": { "min": 0.5, "max": 6.0, "attenuation": 0.5 },
          "branch": null
        }
      ],
      "emotionTransition": {
        "from": "sad",
        "to": "sad",
        "trigger": "story_deep",
        "conditions": { "player_trust_level": 5 }
      }
    },
    {
      "id": "topic_warning",
      "type": "warning",
      "emotions": { "default": "scared" },
      "lines": [
        {
          "text": "Be careful on 5th Street after dark! I heard someone went missing last night. No one knows what happened.",
          "voiceId": "voice_merchant_grocer_12",
          "emotion": "scared",
          "distance": { "min": 0.5, "max": 8.0, "attenuation": 0.7 },
          "branch": null
        }
      ],
      "emotionTransition": {
        "from": "happy",
        "to": "scared",
        "trigger": "danger_reported",
        "conditions": { "crime_event_active": true }
      }
    },
    {
      "id": "topic_idle",
      "type": "idle",
      "emotions": { "default": "bored", "daytime": "happy", "afternoon": "bored", "night": "sad" },
      "lines": [
        {
          "text": "*sigh* Another slow day...",
          "voiceId": "voice_merchant_grocer_13",
          "emotion": "bored",
          "distance": { "min": 1.0, "max": 10.0, "attenuation": 0.4 },
          "branch": null
        },
        {
          "text": "I wonder what my son is doing over in the capital...",
          "voiceId": "voice_merchant_grocer_14",
          "emotion": "sad",
          "distance": { "min": 1.0, "max": 10.0, "attenuation": 0.4 },
          "branch": null
        }
      ],
      "emotionTransition": {
        "from": "bored",
        "to": "bored",
        "trigger": "idle_timer_elapsed",
        "conditions": { "no_customer_for_seconds": 300 }
      }
    },
    {
      "id": "topic_distress",
      "type": "distress",
      "emotions": { "default": "scared" },
      "lines": [
        {
          "text": "HELP! Someone help me! They're trying to rob the store!",
          "voiceId": "voice_merchant_grocer_15",
          "emotion": "scared",
          "distance": { "min": 0.5, "max": 20.0, "attenuation": 0.9 },
          "branch": null
        }
      ],
      "emotionTransition": {
        "from": "any",
        "to": "scared",
        "trigger": "combat_started_nearby",
        "conditions": {}
      }
    },
    {
      "id": "topic_farewell",
      "type": "farewell",
      "emotions": { "default": "happy", "lowRep": "angry" },
      "lines": [
        {
          "text": "Come back anytime! Fair prices, fair people!",
          "voiceId": "voice_merchant_grocer_16",
          "emotion": "happy",
          "distance": { "min": 0.5, "max": 8.0, "attenuation": 0.7 },
          "branch": null
        },
        {
          "text": "Take your business somewhere else if you're gonna be rude!",
          "voiceId": "voice_merchant_grocer_17",
          "emotion": "angry",
          "distance": { "min": 0.5, "max": 8.0, "attenuation": 0.7 },
          "branch": null
        }
      ],
      "emotionTransition": {
        "from": "happy",
        "to": "happy",
        "trigger": "player_left_proximity",
        "conditions": { "last_action": "purchase" }
      }
    },
    {
      "id": "topic_special_event_festival",
      "type": "special-event",
      "emotions": { "default": "happy" },
      "lines": [
        {
          "text": "It's the Harvest Festival! Everything is half price! Come on in!",
          "voiceId": "voice_merchant_grocer_18",
          "emotion": "happy",
          "distance": { "min": 0.5, "max": 8.0, "attenuation": 0.7 },
          "branch": null
        }
      ],
      "emotionTransition": {
        "from": "happy",
        "to": "happy",
        "trigger": "festival_active",
        "conditions": { "global_flag": "festival_harvest_active" }
      }
    }
  ],
  "emotionTransitions": [
    { "from": "happy", "to": "happy", "trigger": "shop_opened", "conditions": {} },
    { "from": "happy", "to": "sad", "trigger": "story_shared", "conditions": { "player_trust_level": 3 } },
    { "from": "happy", "to": "scared", "trigger": "danger_reported", "conditions": { "crime_event_active": true } },
    { "from": "happy", "to": "bored", "trigger": "idle_timer_elapsed", "conditions": { "no_customer_for_seconds": 300 } },
    { "from": "happy", "to": "angry", "trigger": "player_abusive", "conditions": { "player_reputation_penalty": true } },
    { "from": "scared", "to": "happy", "trigger": "threat_resolved", "conditions": {} }
  ],
  "reputationOverrides": [
    { "faction": "faction_civilians", "threshold": 50, "modifier": "friendly_greeting", "emotion": "happy" },
    { "faction": "faction_civilians", "threshold": -25, "modifier": "hostile_response", "emotion": "angry" }
  ]
}
```

---

### NPC Type 2: Guard

```json
{
  "npcId": "npc_guard_patrol_01",
  "npcType": "guard",
  "baseEmotion": "neutral",
  "voiceProfile": {
    "voiceId": "voice_guard_patrol",
    "pitchRange": { "min": 150, "max": 220 },
    "speedRange": { "min": 0.9, "max": 1.1 }
  },
  "personality": ["authoritative", "duty-bound", "firm"],
  "topics": [
    {
      "id": "topic_greeting",
      "type": "greeting",
      "emotions": { "default": "neutral", "hostileZone": "suspicious" },
      "lines": [
        {
          "text": "Halt. State your business.",
          "voiceId": "voice_guard_01",
          "emotion": "neutral",
          "distance": { "min": 1.0, "max": 12.0, "attenuation": 0.8 },
          "branch": "topic_identity"
        },
        {
          "text": "This is a restricted area. Turn back.",
          "voiceId": "voice_guard_02",
          "emotion": "suspicious",
          "distance": { "min": 1.0, "max": 12.0, "attenuation": 0.8 },
          "branch": "topic_identity"
        }
      ],
      "emotionTransition": { "from": "neutral", "to": "neutral", "trigger": "player_approached", "conditions": {} }
    },
    {
      "id": "topic_identity",
      "type": "greeting",
      "emotions": { "default": "neutral", "hasId": "happy", "suspiciousPlayer": "angry" },
      "lines": [
        {
          "text": "Very well. Move along, but keep your hands visible.",
          "voiceId": "voice_guard_03",
          "emotion": "neutral",
          "distance": { "min": 1.0, "max": 12.0, "attenuation": 0.8 },
          "branch": "topic_warned"
        },
        {
          "text": "No identification? I'll have to detain you.",
          "voiceId": "voice_guard_04",
          "emotion": "angry",
          "distance": { "min": 1.0, "max": 12.0, "attenuation": 0.8 },
          "branch": "topic_arrest"
        }
      ],
      "emotionTransition": { "from": "neutral", "to": "angry", "trigger": "no_id_provided", "conditions": { "player_has_id_item": false } }
    },
    {
      "id": "topic_warned",
      "type": "warning",
      "emotions": { "default": "neutral" },
      "lines": [
        {
          "text": "Watch out — there's been trouble in this sector. Stay alert.",
          "voiceId": "voice_guard_05",
          "emotion": "neutral",
          "distance": { "min": 1.0, "max": 12.0, "attenuation": 0.8 },
          "branch": null
        }
      ],
      "emotionTransition": { "from": "neutral", "to": "neutral", "trigger": "information_shared", "conditions": {} }
    },
    {
      "id": "topic_arrest",
      "type": "combat",
      "emotions": { "default": "angry" },
      "lines": [
        {
          "text": "By order of the city authority, you are under arrest!",
          "voiceId": "voice_guard_06",
          "emotion": "angry",
          "distance": { "min": 1.0, "max": 15.0, "attenuation": 0.9 },
          "branch": null
        }
      ],
      "emotionTransition": { "from": "angry", "to": "angry", "trigger": "player_refused_arrest", "conditions": {} }
    },
    {
      "id": "topic_story",
      "type": "story",
      "emotions": { "default": "neutral" },
      "lines": [
        {
          "text": "I've been patrolling these streets for ten years. Seen things you wouldn't believe.",
          "voiceId": "voice_guard_07",
          "emotion": "neutral",
          "distance": { "min": 1.0, "max": 10.0, "attenuation": 0.7 },
          "branch": "topic_story_city"
        }
      ],
      "emotionTransition": { "from": "neutral", "to": "neutral", "trigger": "trusted_guard", "conditions": { "player_trust_level": 4 } }
    },
    {
      "id": "topic_story_city",
      "type": "story",
      "emotions": { "default": "sad" },
      "lines": [
        {
          "text": "This city used to be safe. Now the gangs run half the districts. But I won't give up.",
          "voiceId": "voice_guard_08",
          "emotion": "sad",
          "distance": { "min": 1.0, "max": 10.0, "attenuation": 0.7 },
          "branch": "topic_story_hope"
        }
      ],
      "emotionTransition": { "from": "neutral", "to": "sad", "trigger": "deep_story", "conditions": { "player_trust_level": 5 } }
    },
    {
      "id": "topic_idle",
      "type": "idle",
      "emotions": { "default": "neutral" },
      "lines": [
        {
          "text": "Sector clear... for now.",
          "voiceId": "voice_guard_09",
          "emotion": "neutral",
          "distance": { "min": 2.0, "max": 15.0, "attenuation": 0.5 },
          "branch": null
        }
      ],
      "emotionTransition": { "from": "neutral", "to": "neutral", "trigger": "idle_timer_elapsed", "conditions": {} }
    },
    {
      "id": "topic_distress",
      "type": "distress",
      "emotions": { "default": "angry" },
      "lines": [
        {
          "text": "Suspect fleeing east! All units, converge on that position!",
          "voiceId": "voice_guard_10",
          "emotion": "angry",
          "distance": { "min": 1.0, "max": 30.0, "attenuation": 0.9 },
          "branch": null
        }
      ],
      "emotionTransition": { "from": "any", "to": "angry", "trigger": "chime_started", "conditions": {} }
    },
    {
      "id": "topic_farewell",
      "type": "farewell",
      "emotions": { "default": "neutral" },
      "lines": [
        {
          "text": "Carry on. Stay out of trouble.",
          "voiceId": "voice_guard_11",
          "emotion": "neutral",
          "distance": { "min": 1.0, "max": 12.0, "attenuation": 0.8 },
          "branch": null
        }
      ],
      "emotionTransition": { "from": "neutral", "to": "neutral", "trigger": "player_departed", "conditions": {} }
    },
    {
      "id": "topic_special_event_protest",
      "type": "special-event",
      "emotions": { "default": "neutral" },
      "lines": [
        {
          "text": "This is a protest zone. Civilians must evacuate to the safe perimeter. Do not intervene unless provoked.",
          "voiceId": "voice_guard_12",
          "emotion": "neutral",
          "distance": { "min": 1.0, "max": 20.0, "attenuation": 0.8 },
          "branch": null
        }
      ],
      "emotionTransition": { "from": "neutral", "to": "neutral", "trigger": "protest_active", "conditions": { "global_flag": "political_protest_active" } }
    }
  ],
  "emotionTransitions": [
    { "from": "neutral", "to": "neutral", "trigger": "player_approached", "conditions": {} },
    { "from": "neutral", "to": "angry", "trigger": "no_id_provided", "conditions": { "player_has_id_item": false } },
    { "from": "angry", "to": "neutral", "trigger": "id_provided", "conditions": { "player_has_id_item": true } },
    { "from": "neutral", "to": "sad", "trigger": "deep_story", "conditions": { "player_trust_level": 5 } },
    { "from": "any", "to": "angry", "trigger": "chime_started", "conditions": {} },
    { "from": "suspicious", "to": "neutral", "trigger": "verified_civilian", "conditions": {} }
  ],
  "reputationOverrides": [
    { "faction": "faction_police", "threshold": 50, "modifier": "respectful_greeting", "emotion": "happy" },
    { "faction": "faction_police", "threshold": -25, "modifier": "hostile_response", "emotion": "angry" }
  ]
}
```

---

### NPC Type 3: Civilian

```json
{
  "npcId": "npc_civilian_commuter",
  "npcType": "civilian",
  "baseEmotion": "neutral",
  "voiceProfile": {
    "voiceId": "voice_civilian_commuter",
    "pitchRange": { "min": 350, "max": 500 },
    "speedRange": { "min": 0.85, "max": 1.15 }
  },
  "personality": ["nervous", "kind", "gossip"],
  "topics": [
    {
      "id": "topic_greeting",
      "type": "greeting",
      "emotions": { "default": "neutral", "daytime": "happy", "night": "suspicious" },
      "lines": [
        {
          "text": "Oh, hi. Sorry, I'm in a rush.",
          "voiceId": "voice_civilian_01",
          "emotion": "neutral",
          "distance": { "min": 1.0, "max": 6.0, "attenuation": 0.6 },
          "branch": "topic_idle"
        },
        {
          "text": "Morning! Beautiful day, isn't it?",
          "voiceId": "voice_civilian_02",
          "emotion": "happy",
          "distance": { "min": 1.0, "max": 6.0, "attenuation": 0.6 },
          "branch": "topic_idle"
        }
      ],
      "emotionTransition": { "from": "neutral", "to": "happy", "trigger": "player_approached", "conditions": { "timeOfDay": "morning" } }
    },
    {
      "id": "topic_story",
      "type": "story",
      "emotions": { "default": "bored" },
      "lines": [
        {
          "text": "Did you hear? The mayor's going to close down the old factory district. Half the shops on this street will have to shut down.",
          "voiceId": "voice_civilian_03",
          "emotion": "sad",
          "distance": { "min": 1.0, "max": 8.0, "attenuation": 0.6 },
          "branch": "topic_story_opinion"
        }
      ],
      "emotionTransition": { "from": "bored", "to": "sad", "trigger": "gossip_shared", "conditions": { "player_trust_level": 2 } }
    },
    {
      "id": "topic_story_opinion",
      "type": "story",
      "emotions": { "default": "angry" },
      "lines": [
        {
          "text": "They don't care about us. It's always about profit, profit, profit.",
          "voiceId": "voice_civilian_04",
          "emotion": "angry",
          "distance": { "min": 1.0, "max": 8.0, "attenuation": 0.6 },
          "branch": null
        }
      ],
      "emotionTransition": { "from": "sad", "to": "angry", "trigger": "political_talk", "conditions": {} }
    },
    {
      "id": "topic_warning",
      "type": "warning",
      "emotions": { "default": "scared" },
      "lines": [
        {
          "text": "Don't go through the alley behind the bank! There was a mugging there last week!",
          "voiceId": "voice_civilian_05",
          "emotion": "scared",
          "distance": { "min": 1.0, "max": 8.0, "attenuation": 0.7 },
          "branch": null
        }
      ],
      "emotionTransition": { "from": "neutral", "to": "scared", "trigger": "crime_nearby", "conditions": { "crime_event_active": true } }
    },
    {
      "id": "topic_idle",
      "type": "idle",
      "emotions": { "default": "bored", "morning": "happy", "afternoon": "bored", "night": "scared" },
      "lines": [
        {
          "text": "*checking phone* Still ten minutes until the bus...",
          "voiceId": "voice_civilian_06",
          "emotion": "bored",
          "distance": { "min": 2.0, "max": 12.0, "attenuation": 0.4 },
          "branch": null
        }
      ],
      "emotionTransition": { "from": "bored", "to": "bored", "trigger": "idle_timer_elapsed", "conditions": {} }
    },
    {
      "id": "topic_distress",
      "type": "distress",
      "emotions": { "default": "scared" },
      "lines": [
        {
          "text": "HELP! Someone please! I need help!",
          "voiceId": "voice_civilian_07",
          "emotion": "scared",
          "distance": { "min": 1.0, "max": 25.0, "attenuation": 0.9 },
          "branch": null
        }
      ],
      "emotionTransition": { "from": "any", "to": "scared", "trigger": "player_in_danger", "conditions": {} }
    },
    {
      "id": "topic_farewell",
      "type": "farewell",
      "emotions": { "default": "neutral" },
      "lines": [
        {
          "text": "Take care, now. Have a good one!",
          "voiceId": "voice_civilian_08",
          "emotion": "happy",
          "distance": { "min": 1.0, "max": 6.0, "attenuation": 0.6 },
          "branch": null
        }
      ],
      "emotionTransition": { "from": "happy", "to": "happy", "trigger": "player_departed", "conditions": { "last_interaction": "friendly" } }
    }
  ],
  "emotionTransitions": [
    { "from": "neutral", "to": "happy", "trigger": "player_approached", "conditions": { "timeOfDay": "morning" } },
    { "from": "bored", "to": "sad", "trigger": "gossip_shared", "conditions": { "player_trust_level": 2 } },
    { "from": "sad", "to": "angry", "trigger": "political_talk", "conditions": {} },
    { "from": "neutral", "to": "scared", "trigger": "crime_nearby", "conditions": { "crime_event_active": true } },
    { "from": "any", "to": "scared", "trigger": "player_in_danger", "conditions": {} },
    { "from": "bored", "to": "happy", "trigger": "festival_active", "conditions": { "global_flag": "festival_harvest_active" } }
  ],
  "reputationOverrides": [
    { "faction": "faction_civilians", "threshold": 50, "modifier": "friendly_response", "emotion": "happy" },
    { "faction": "faction_civilians", "threshold": -25, "modifier": "wary_response", "emotion": "suspicious" }
  ]
}
```

---

### NPC Type 4: Official

```json
{
  "npcId": "npc_official_clerk",
  "npcType": "official",
  "baseEmotion": "neutral",
  "voiceProfile": {
    "voiceId": "voice_official_clerk",
    "pitchRange": { "min": 280, "max": 380 },
    "speedRange": { "min": 0.9, "max": 1.05 }
  },
  "personality": ["formal", "procedural", "rule-abiding"],
  "topics": [
    {
      "id": "topic_greeting",
      "type": "greeting",
      "emotions": { "default": "neutral" },
      "lines": [
        {
          "text": "Welcome to the City Services Office. Please state the nature of your visit.",
          "voiceId": "voice_official_01",
          "emotion": "neutral",
          "distance": { "min": 0.5, "max": 5.0, "attenuation": 0.6 },
          "branch": "topic_service"
        }
      ],
      "emotionTransition": { "from": "neutral", "to": "neutral", "trigger": "player_approached", "conditions": {} }
    },
    {
      "id": "topic_service",
      "type": "greeting",
      "emotions": { "default": "neutral" },
      "lines": [
        {
          "text": "I can help with permits, registrations, and official documentation. Which do you need?",
          "voiceId": "voice_official_02",
          "emotion": "neutral",
          "distance": { "min": 0.5, "max": 5.0, "attenuation": 0.6 },
          "branch": "topic_permit"
        }
      ],
      "emotionTransition": { "from": "neutral", "to": "neutral", "trigger": "service_requested", "conditions": {} }
    },
    {
      "id": "topic_permit",
      "type": "explain",
      "emotions": { "default": "neutral" },
      "lines": [
        {
          "text": "A business permit requires: proof of identity, a clean record, and the standard fee of 200 credits.",
          "voiceId": "voice_official_03",
          "emotion": "neutral",
          "distance": { "min": 0.5, "max": 5.0, "attenuation": 0.6 },
          "branch": "topic_permit_process"
        }
      ],
      "emotionTransition": { "from": "neutral", "to": "neutral", "trigger": "permit_explained", "conditions": {} }
    },
    {
      "id": "topic_permit_process",
      "type": "explain",
      "emotions": { "default": "neutral" },
      "lines": [
        {
          "text": "Processing takes three business days. You'll receive a notification when it's ready.",
          "voiceId": "voice_official_04",
          "emotion": "neutral",
          "distance": { "min": 0.5, "max": 5.0, "attenuation": 0.6 },
          "branch": "topic_permit_wait"
        }
      ],
      "emotionTransition": { "from": "neutral", "to": "neutral", "trigger": "process_explained", "conditions": {} }
    },
    {
      "id": "topic_permit_wait",
      "type": "explain",
      "emotions": { "default": "bored" },
      "lines": [
        {
          "text": "Unfortunately, there's nothing I can do to expedite it. The system processes things in order.",
          "voiceId": "voice_official_05",
          "emotion": "bored",
          "distance": { "min": 0.5, "max": 5.0, "attenuation": 0.6 },
          "branch": null
        }
      ],
      "emotionTransition": { "from": "neutral", "to": "bored", "trigger": "expedite_requested", "conditions": {} }
    },
    {
      "id": "topic_warning",
      "type": "warning",
      "emotions": { "default": "neutral" },
      "lines": [
        {
          "text": "Please be advised that operating without a license in this district carries a fine of 500 credits.",
          "voiceId": "voice_official_06",
          "emotion": "neutral",
          "distance": { "min": 0.5, "max": 8.0, "attenuation": 0.7 },
          "branch": null
        }
      ],
      "emotionTransition": { "from": "neutral", "to": "neutral", "trigger": "regulation_mentioned", "conditions": {} }
    },
    {
      "id": "topic_story",
      "type": "story",
      "emotions": { "default": "sad" },
      "lines": [
        {
          "text": "I've worked here for fifteen years. This city... it changes every day. Sometimes for the better, sometimes not.",
          "voiceId": "voice_official_07",
          "emotion": "sad",
          "distance": { "min": 0.5, "max": 6.0, "attenuation": 0.5 },
          "branch": null
        }
      ],
      "emotionTransition": { "from": "neutral", "to": "sad", "trigger": "deep_story", "conditions": { "player_trust_level": 4 } }
    },
    {
      "id": "topic_idle",
      "type": "idle",
      "emotions": { "default": "bored" },
      "lines": [
        {
          "text": "*typing on keyboard* Form 47-B. Form 47-C. Always the forms...",
          "voiceId": "voice_official_08",
          "emotion": "bored",
          "distance": { "min": 2.0, "max": 12.0, "attenuation": 0.4 },
          "branch": null
        }
      ],
      "emotionTransition": { "from": "bored", "to": "bored", "trigger": "idle_timer_elapsed", "conditions": {} }
    },
    {
      "id": "topic_farewell",
      "type": "farewell",
      "emotions": { "default": "neutral" },
      "lines": [
        {
          "text": "Your paperwork will be ready in three business days. Have a productive day.",
          "voiceId": "voice_official_09",
          "emotion": "neutral",
          "distance": { "min": 0.5, "max": 5.0, "attenuation": 0.6 },
          "branch": null
        }
      ],
      "emotionTransition": { "from": "neutral", "to": "neutral", "trigger": "player_departed", "conditions": {} }
    }
  ],
  "emotionTransitions": [
    { "from": "neutral", "to": "neutral", "trigger": "player_approached", "conditions": {} },
    { "from": "neutral", "to": "bored", "trigger": "expedite_requested", "conditions": {} },
    { "from": "neutral", "to": "sad", "trigger": "deep_story", "conditions": { "player_trust_level": 4 } },
    { "from": "neutral", "to": "angry", "trigger": "bribery_attempt", "conditions": {} },
    { "from": "any", "to": "angry", "trigger": "crime_nearby", "conditions": {} },
    { "from": "bored", "to": "neutral", "trigger": "player_service", "conditions": { "active_client": true } }
  ],
  "reputationOverrides": [
    { "faction": "faction_government", "threshold": 50, "modifier": "expedited_service", "emotion": "happy" },
    { "faction": "faction_government", "threshold": -25, "modifier": "hostile_response", "emotion": "angry" }
  ]
}
```

---

### NPC Type 5: Criminal

```json
{
  "npcId": "npc_criminal_thug",
  "npcType": "criminal",
  "baseEmotion": "suspicious",
  "voiceProfile": {
    "voiceId": "voice_criminal_thug",
    "pitchRange": { "min": 120, "max": 180 },
    "speedRange": { "min": 0.95, "max": 1.2 }
  },
  "personality": ["hostile", "greedy", "cunning"],
  "topics": [
    {
      "id": "topic_greeting",
      "type": "greeting",
      "emotions": { "default": "suspicious", "intimidating": "angry" },
      "lines": [
        {
          "text": "What do you want? This ain't your neighborhood.",
          "voiceId": "voice_criminal_01",
          "emotion": "suspicious",
          "distance": { "min": 1.0, "max": 10.0, "attenuation": 0.7 },
          "branch": "topic_interrogation"
        },
        {
          "text": "Hey. Got a minute? I might have something you're interested in.",
          "voiceId": "voice_criminal_02",
          "emotion": "suspicious",
          "distance": { "min": 1.0, "max": 10.0, "attenuation": 0.7 },
          "branch": "topic_deal"
        }
      ],
      "emotionTransition": { "from": "suspicious", "to": "suspicious", "trigger": "player_approached", "conditions": {} }
    },
    {
      "id": "topic_interrogation",
      "type": "threaten",
      "emotions": { "default": "angry" },
      "lines": [
        {
          "text": "You got a problem? Because I don't like people asking questions.",
          "voiceId": "voice_criminal_03",
          "emotion": "angry",
          "distance": { "min": 1.0, "max": 10.0, "attenuation": 0.7 },
          "branch": "topic_threat_escalate"
        }
      ],
      "emotionTransition": { "from": "suspicious", "to": "angry", "trigger": "player_interrogated", "conditions": {} }
    },
    {
      "id": "topic_threat_escalate",
      "type": "threaten",
      "emotions": { "default": "angry" },
      "lines": [
        {
          "text": "Last warning. Get out of my face before I make you.",
          "voiceId": "voice_criminal_04",
          "emotion": "angry",
          "distance": { "min": 1.0, "max": 8.0, "attenuation": 0.8 },
          "branch": null
        }
      ],
      "emotionTransition": { "from": "angry", "to": "angry", "trigger": "threat_escalated", "conditions": {} }
    },
    {
      "id": "topic_deal",
      "type": "shop",
      "emotions": { "default": "suspicious" },
      "lines": [
        {
          "text": "I know things. I know people. And I know where to get stuff the law doesn't want you to have.",
          "voiceId": "voice_criminal_05",
          "emotion": "suspicious",
          "distance": { "min": 1.0, "max": 8.0, "attenuation": 0.7 },
          "branch": "topic_black_market"
        }
      ],
      "emotionTransition": { "from": "suspicious", "to": "suspicious", "trigger": "black_market_offered", "conditions": { "player_in_dark_zone": true } }
    },
    {
      "id": "topic_black_market",
      "type": "shop",
      "emotions": { "default": "suspicious" },
      "lines": [
        {
          "text": "Weapons. Keys. Information. Everything you need, if you've got the credits.",
          "voiceId": "voice_criminal_06",
          "emotion": "suspicious",
          "distance": { "min": 1.0, "max": 8.0, "attenuation": 0.7 },
          "branch": "topic_black_market_items"
        }
      ],
      "emotionTransition": { "from": "suspicious", "to": "suspicious", "trigger": "interest_shown", "conditions": { "player_has_money": true } }
    },
    {
      "id": "topic_black_market_items",
      "type": "shop",
      "emotions": { "default": "happy" },
      "lines": [
        {
          "text": "Now we're talking. Let me show you what I've got.",
          "voiceId": "voice_criminal_07",
          "emotion": "happy",
          "distance": { "min": 1.0, "max": 8.0, "attenuation": 0.7 },
          "branch": null
        }
      ],
      "emotionTransition": { "from": "suspicious", "to": "happy", "trigger": "deal_made", "conditions": { "player_purchased": true } }
    },
    {
      "id": "topic_story",
      "type": "story",
      "emotions": { "default": "sad" },
      "lines": [
        {
          "text": "I didn't choose this life. The city made me a criminal. They took everything from me.",
          "voiceId": "voice_criminal_08",
          "emotion": "sad",
          "distance": { "min": 1.0, "max": 8.0, "attenuation": 0.6 },
          "branch": null
        }
      ],
      "emotionTransition": { "from": "suspicious", "to": "sad", "trigger": "earned_trust", "conditions": { "player_trust_level": 5 } }
    },
    {
      "id": "topic_warning",
      "type": "warning",
      "emotions": { "default": "scared" },
      "lines": [
        {
          "text": "Listen, you should stay away from the docks tonight. The other gang's making a move.",
          "voiceId": "voice_criminal_09",
          "emotion": "scared",
          "distance": { "min": 1.0, "max": 10.0, "attenuation": 0.7 },
          "branch": null
        }
      ],
      "emotionTransition": { "from": "any", "to": "scared", "trigger": "gang_conflict_warning", "conditions": { "gang_conflict_active": true } }
    },
    {
      "id": "topic_idle",
      "type": "idle",
      "emotions": { "default": "bored" },
      "lines": [
        {
          "text": "Another quiet night in the slums. Nothing ever happens here. Not that I'm complaining.",
          "voiceId": "voice_criminal_10",
          "emotion": "bored",
          "distance": { "min": 2.0, "max": 12.0, "attenuation": 0.4 },
          "branch": null
        }
      ],
      "emotionTransition": { "from": "bored", "to": "bored", "trigger": "idle_timer_elapsed", "conditions": {} }
    },
    {
      "id": "topic_distress",
      "type": "distress",
      "emotions": { "default": "scared" },
      "lines": [
        {
          "text": "Oh crap — it's the rival gang! Run!",
          "voiceId": "voice_criminal_11",
          "emotion": "scared",
          "distance": { "min": 1.0, "max": 20.0, "attenuation": 0.9 },
          "branch": null
        }
      ],
      "emotionTransition": { "from": "any", "to": "scared", "trigger": "enemy_encounter", "conditions": {} }
    }
  ],
  "emotionTransitions": [
    { "from": "suspicious", "to": "suspicious", "trigger": "player_approached", "conditions": {} },
    { "from": "suspicious", "to": "angry", "trigger": "player_interrogated", "conditions": {} },
    { "from": "angry", "to": "angry", "trigger": "threat_escalated", "conditions": {} },
    { "from": "suspicious", "to": "happy", "trigger": "deal_made", "conditions": { "player_purchased": true } },
    { "from": "suspicious", "to": "sad", "trigger": "earned_trust", "conditions": { "player_trust_level": 5 } },
    { "from": "any", "to": "scared", "trigger": "enemy_encounter", "conditions": {} }
  ],
  "reputationOverrides": [
    { "faction": "faction_underground", "threshold": 50, "modifier": "respectful_deal", "emotion": "happy" },
    { "faction": "faction_underground", "threshold": -25, "modifier": "hostile_response", "emotion": "angry" }
  ]
}
```

---

### NPC Type 6: Worker

```json
{
  "npcId": "npc_worker_factory",
  "npcType": "worker",
  "baseEmotion": "bored",
  "voiceProfile": {
    "voiceId": "voice_worker_factory",
    "pitchRange": { "min": 200, "max": 300 },
    "speedRange": { "min": 0.8, "max": 1.1 }
  },
  "personality": ["tired", "hardworking", "cynical"],
  "topics": [
    {
      "id": "topic_greeting",
      "type": "greeting",
      "emotions": { "default": "bored", "offDuty": "happy" },
      "lines": [
        {
          "text": "*sigh* What do you want? I'm on break.",
          "voiceId": "voice_worker_01",
          "emotion": "bored",
          "distance": { "min": 1.0, "max": 6.0, "attenuation": 0.6 },
          "branch": "topic_work"
        },
        {
          "text": "Hey! You're not from management, right? Good.",
          "voiceId": "voice_worker_02",
          "emotion": "happy",
          "distance": { "min": 1.0, "max": 6.0, "attenuation": 0.6 },
          "branch": "topic_work"
        }
      ],
      "emotionTransition": { "from": "bored", "to": "happy", "trigger": "off_duty", "conditions": { "timeOfDay": "evening" } }
    },
    {
      "id": "topic_work",
      "type": "idle",
      "emotions": { "default": "bored" },
      "lines": [
        {
          "text": "Same machine, same line, same shift. Every day. You get used to it, I guess.",
          "voiceId": "voice_worker_03",
          "emotion": "bored",
          "distance": { "min": 1.0, "max": 6.0, "attenuation": 0.6 },
          "branch": "topic_work_opinion"
        }
      ],
      "emotionTransition": { "from": "bored", "to": "bored", "trigger": "work_talk", "conditions": {} }
    },
    {
      "id": "topic_work_opinion",
      "type": "idle",
      "emotions": { "default": "angry" },
      "lines": [
        {
          "text": "They cut our pay again. Said the market is bad. But the bosses' bonuses? Still the same.",
          "voiceId": "voice_worker_04",
          "emotion": "angry",
          "distance": { "min": 1.0, "max": 8.0, "attenuation": 0.7 },
          "branch": "topic_work_strike"
        }
      ],
      "emotionTransition": { "from": "bored", "to": "angry", "trigger": "pay_complaint", "conditions": {} }
    },
    {
      "id": "topic_work_strike",
      "type": "story",
      "emotions": { "default": "angry" },
      "lines": [
        {
          "text": "We should unionize. Maybe then people would listen. But everyone's too scared.",
          "voiceId": "voice_worker_05",
          "emotion": "angry",
          "distance": { "min": 1.0, "max": 8.0, "attenuation": 0.7 },
          "branch": null
        }
      ],
      "emotionTransition": { "from": "angry", "to": "angry", "trigger": "union_talk", "conditions": {} }
    },
    {
      "id": "topic_warning",
      "type": "warning",
      "emotions": { "default": "scared" },
      "lines": [
        {
          "text": "Watch out for the third floor conveyor belt. It's been acting up. Last week someone lost a finger.",
          "voiceId": "voice_worker_06",
          "emotion": "scared",
          "distance": { "min": 1.0, "max": 10.0, "attenuation": 0.7 },
          "branch": null
        }
      ],
      "emotionTransition": { "from": "any", "to": "scared", "trigger": "safety_warning", "conditions": { "safety_incident_active": true } }
    },
    {
      "id": "topic_idle",
      "type": "idle",
      "emotions": { "default": "bored" },
      "lines": [
        {
          "text": "I just want to go home and sit in silence for a few hours.",
          "voiceId": "voice_worker_07",
          "emotion": "bored",
          "distance": { "min": 2.0, "max": 12.0, "attenuation": 0.4 },
          "branch": null
        }
      ],
      "emotionTransition": { "from": "bored", "to": "bored", "trigger": "idle_timer_elapsed", "conditions": {} }
    },
    {
      "id": "topic_distress",
      "type": "distress",
      "emotions": { "default": "scared" },
      "lines": [
        {
          "text": "FIRE! There's a fire on the upper level! Evacuate!",
          "voiceId": "voice_worker_08",
          "emotion": "scared",
          "distance": { "min": 1.0, "max": 30.0, "attenuation": 0.9 },
          "branch": null
        }
      ],
      "emotionTransition": { "from": "any", "to": "scared", "trigger": "fire_event", "conditions": { "fire_event_active": true } }
    },
    {
      "id": "topic_farewell",
      "type": "farewell",
      "emotions": { "default": "bored" },
      "lines": [
        {
          "text": "See you tomorrow. Same time, same machine.",
          "voiceId": "voice_worker_09",
          "emotion": "bored",
          "distance": { "min": 1.0, "max": 6.0, "attenuation": 0.6 },
          "branch": null
        }
      ],
      "emotionTransition": { "from": "bored", "to": "bored", "trigger": "player_departed", "conditions": {} }
    }
  ],
  "emotionTransitions": [
    { "from": "bored", "to": "happy", "trigger": "off_duty", "conditions": { "timeOfDay": "evening" } },
    { "from": "bored", "to": "bored", "trigger": "work_talk", "conditions": {} },
    { "from": "bored", "to": "angry", "trigger": "pay_complaint", "conditions": {} },
    { "from": "any", "to": "scared", "trigger": "safety_warning", "conditions": { "safety_incident_active": true } },
    { "from": "any", "to": "scared", "trigger": "fire_event", "conditions": { "fire_event_active": true } },
    { "from": "bored", "to": "happy", "trigger": "weekend", "conditions": { "dayOfWeek": "saturday" } }
  ],
  "reputationOverrides": [
    { "faction": "faction_workers", "threshold": 50, "modifier": "fellow_worker", "emotion": "happy" },
    { "faction": "faction_workers", "threshold": -25, "modifier": "distant_response", "emotion": "bored" }
  ]
}
```

---

### NPC Type 7: Specialist

```json
{
  "npcId": "npc_specialist_mechanic",
  "npcType": "specialist",
  "baseEmotion": "happy",
  "voiceProfile": {
    "voiceId": "voice_mechanic",
    "pitchRange": { "min": 250, "max": 350 },
    "speedRange": { "min": 0.9, "max": 1.2 }
  },
  "personality": ["friendly", "knowledgeable", "proud"],
  "topics": [
    {
      "id": "topic_greeting",
      "type": "greeting",
      "emotions": { "default": "happy" },
      "lines": [
        {
          "text": "Hey there! Need something fixed? I've been working on engines since I was twelve!",
          "voiceId": "voice_mechanic_01",
          "emotion": "happy",
          "distance": { "min": 1.0, "max": 8.0, "attenuation": 0.7 },
          "branch": "topic_services"
        }
      ],
      "emotionTransition": { "from": "happy", "to": "happy", "trigger": "player_approached", "conditions": {} }
    },
    {
      "id": "topic_services",
      "type": "shop",
      "emotions": { "default": "happy" },
      "lines": [
        {
          "text": "I do engine repairs, weapon modifications, armor plating, and custom builds. What can I do for you?",
          "voiceId": "voice_mechanic_02",
          "emotion": "happy",
          "distance": { "min": 1.0, "max": 8.0, "attenuation": 0.7 },
          "branch": "topic_engine"
        }
      ],
      "emotionTransition": { "from": "happy", "to": "happy", "trigger": "services_explained", "conditions": {} }
    },
    {
      "id": "topic_engine",
      "type": "shop",
      "emotions": { "default": "happy" },
      "lines": [
        {
          "text": "Engine work is my specialty. I rebuilt a vintage speeder that could outrun a patrol car.",
          "voiceId": "voice_mechanic_03",
          "emotion": "happy",
          "distance": { "min": 1.0, "max": 8.0, "attenuation": 0.7 },
          "branch": "topic_engine_details"
        }
      ],
      "emotionTransition": { "from": "happy", "to": "happy", "trigger": "engine_requested", "conditions": {} }
    },
    {
      "id": "topic_engine_details",
      "type": "explain",
      "emotions": { "default": "happy" },
      "lines": [
        {
          "text": "For engine tuning, I'll need the vehicle and some raw components. Takes about an hour to recalibrate.",
          "voiceId": "voice_mechanic_04",
          "emotion": "happy",
          "distance": { "min": 1.0, "max": 8.0, "attenuation": 0.7 },
          "branch": "topic_engine_craft"
        }
      ],
      "emotionTransition": { "from": "happy", "to": "happy", "trigger": "engine_details_requested", "conditions": {} }
    },
    {
      "id": "topic_engine_craft",
      "type": "explain",
      "emotions": { "default": "happy" },
      "lines": [
        {
          "text": "I'll also throw in a free diagnostic scan if you bring me salvage from the junkyard.",
          "voiceId": "voice_mechanic_05",
          "emotion": "happy",
          "distance": { "min": 1.0, "max": 8.0, "attenuation": 0.7 },
          "branch": null
        }
      ],
      "emotionTransition": { "from": "happy", "to": "happy", "trigger": "deal_offered", "conditions": {} }
    },
    {
      "id": "topic_story",
      "type": "story",
      "emotions": { "default": "happy" },
      "lines": [
        {
          "text": "You know, I used to work for the city's transport division. Best job I ever had. Until they shut it down.",
          "voiceId": "voice_mechanic_06",
          "emotion": "sad",
          "distance": { "min": 1.0, "max": 8.0, "attenuation": 0.6 },
          "branch": "topic_story_pride"
        }
      ],
      "emotionTransition": { "from": "happy", "to": "sad", "trigger": "deep_story", "conditions": { "player_trust_level": 3 } }
    },
    {
      "id": "topic_story_pride",
      "type": "story",
      "emotions": { "default": "happy" },
      "lines": [
        {
          "text": "Now I work for myself. My hands build things that actually work. That's enough for me.",
          "voiceId": "voice_mechanic_07",
          "emotion": "happy",
          "distance": { "min": 1.0, "max": 8.0, "attenuation": 0.6 },
          "branch": null
        }
      ],
      "emotionTransition": { "from": "sad", "to": "happy", "trigger": "story_conclusion", "conditions": {} }
    },
    {
      "id": "topic_warning",
      "type": "warning",
      "emotions": { "default": "suspicious" },
      "lines": [
        {
          "text": "Be careful with modified engines near police checkpoints. They can tell when something's not stock.",
          "voiceId": "voice_mechanic_08",
          "emotion": "suspicious",
          "distance": { "min": 1.0, "max": 10.0, "attenuation": 0.7 },
          "branch": null
        }
      ],
      "emotionTransition": { "from": "happy", "to": "suspicious", "trigger": "police_warning", "conditions": {} }
    },
    {
      "id": "topic_idle",
      "type": "idle",
      "emotions": { "default": "bored" },
      "lines": [
        {
          "text": "*tink tink tink* Just one more adjustment... there we go.",
          "voiceId": "voice_mechanic_09",
          "emotion": "happy",
          "distance": { "min": 2.0, "max": 12.0, "attenuation": 0.4 },
          "branch": null
        }
      ],
      "emotionTransition": { "from": "happy", "to": "happy", "trigger": "working", "conditions": { "currently_repairing": true } }
    },
    {
      "id": "topic_distress",
      "type": "distress",
      "emotions": { "default": "scared" },
      "lines": [
        {
          "text": "Ouch! The hydraulic press just went haywire! Someone help me get this off!",
          "voiceId": "voice_mechanic_10",
          "emotion": "scared",
          "distance": { "min": 1.0, "max": 15.0, "attenuation": 0.8 },
          "branch": null
        }
      ],
      "emotionTransition": { "from": "any", "to": "scared", "trigger": "accident", "conditions": { "workplace_accident": true } }
    }
  ],
  "emotionTransitions": [
    { "from": "happy", "to": "happy", "trigger": "player_approached", "conditions": {} },
    { "from": "happy", "to": "sad", "trigger": "deep_story", "conditions": { "player_trust_level": 3 } },
    { "from": "sad", "to": "happy", "trigger": "story_conclusion", "conditions": {} },
    { "from": "happy", "to": "suspicious", "trigger": "police_warning", "conditions": {} },
    { "from": "any", "to": "scared", "trigger": "accident", "conditions": { "workplace_accident": true } },
    { "from": "bored", "to": "happy", "trigger": "customer_arrived", "conditions": { "player_at_workshop": true } }
  ],
  "reputationOverrides": [
    { "faction": "faction_mechanics", "threshold": 50, "modifier": "loyal_customer", "emotion": "happy" },
    { "faction": "faction_mechanics", "threshold": -25, "modifier": "distant_response", "emotion": "neutral" }
  ]
}
```

## Dialogue JSON Schema (summary)

```json
{
  "type": "object",
  "required": ["npcId", "npcType", "topics"],
  "properties": {
    "npcId": { "type": "string", "pattern": "^npc_[a-z_]+" },
    "npcType": { "type": "string", "enum": ["merchant", "guard", "civilian", "official", "criminal", "worker", "specialist"] },
    "baseEmotion": { "type": "string", "enum": ["happy", "angry", "sad", "neutral", "scared", "surprised", "suspicious", "bored"] },
    "voiceProfile": { "type": "object" },
    "personality": { "type": "array", "items": { "type": "string" } },
    "topics": { "type": "array", "items": { "$ref": "#/definitions/Topic" } },
    "emotionTransitions": { "type": "array", "items": { "type": "object" } },
    "reputationOverrides": { "type": "array", "items": { "type": "object" } }
  }
}
```
