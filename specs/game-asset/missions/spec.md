# GAME-ASSET-MISSIONS — Mission and content assets

Owner: arbora-city.
Cross-repo IDs: `CITY-KIT-R001` (kit palette).
Public provenance: this specification.

## Outcome

All mission content, dialogue trees, and game events are structured as data-driven assets. Missions define objectives, triggers, rewards, and NPC interactions through a JSON/YAML-based format. Dialogue defines NPC speech, emotions, and response trees.

## Asset Categories

| Category | Count | Description |
|----------|-------|-------------|
| `mission.type` | 6 | Delivery, escort, combat, exploration, puzzle, social |
| `mission.objective` | 12 | Find, deliver, defend, attack, recover, destroy |
| `mission.rewards` | 4 | Money, XP, items, reputation |
| `dialogue.topic` | 10 | Greeting, shop, warning, story, idle, combat, distress, farewell, emotion, special |
| `dialogue.emotion` | 5 | Happy, angry, sad, neutral, scared |
| `dialogue.response` | 8 | Affirm, deny, ask, warn, joke, threaten, explain, silence |
| `event.type` | 5 | Festival, natural, pirate, economic, crime |

### User Scenarios & Testing

### User Story 1 — A mission is defined through JSON

A game dev defines a mission using a structured JSON format.

**Acceptance Scenarios**:

1. **Given** a mission JSON file, **When** it is loaded by the game engine, **Then** all required fields are validated (title, objectives, rewards, triggers).
2. **Given** a mission with missing objectives, **When** it is loaded, **Then** the engine reports `MISSING_OBJECTIVES`.

### User Story 2 — Dialogue trees are defined and browsed

A game dev defines an NPC dialogue tree through JSON.

**Acceptance Scenarios**:

1. **Given** a dialogue JSON file, **When** it is loaded by the game engine, **Then** the NPC can speak with the defined topics and responses.
2. **Given** a dialogue tree, **When** it is reviewed via the Craft Suite API, **Then** the review tool reports topics, responses, and emotion coverage.

## Requirements

- **FR-001**: All missions have a unique ID and at least one objective. Rows: `GAME-ASSET-MISSIONS-R001`, `GAME-ASSET-MISSIONS-R002`.
- **FR-002**: All dialogue trees have at least one emotion per NPC. Rows: `GAME-ASSET-MISSIONS-R003`, `GAME-ASSET-MISSIONS-R004`.
- **FR-003**: All missions have rewards defined. Rows: `GAME-ASSET-MISSIONS-R005`, `GAME-ASSET-MISSIONS-R006`.
- **FR-004**: All missions have trigger conditions. Rows: `GAME-ASSET-MISSIONS-R007`, `GAME-ASSET-MISSIONS-R008`.

## Content structure (templates to be created)

### Mission template (`data/missions/{id}.json`)
```json
{
  "id": "mission_delivery_001",
  "type": "delivery",
  "title": "Grocery delivery",
  "description": "Deliver groceries to the apartment building.",
  "objectives": [
    { "type": "find", "target": "grocery_bag", "position": { "x": 100, "y": 50 } },
    { "type": "deliver", "target": "npc_resident", "position": { "x": 200, "y": 100 } }
  ],
  "rewards": { "money": 50, "xp": 100, "reputation": 5 },
  "triggers": { "npc_greeting": "I need groceries delivered...", "on_start": "Pick up the bag at the grocery store." }
}
```

### Dialogue template (`data/dialogue/{npc_id}.json`)
```json
{
  "npcId": "npc_chef",
  "topics": [
    {
      "id": "food",
      "prompt": "Tell me about food.",
      "response": "I'm a chef! My specialty is local cuisine.",
      "emotion": "happy",
      "responses": [
        { "prompt": "Can you cook for me?", "response": "Of course! What would you like?" },
        { "prompt": "Show me your kitchen.", "response": "Follow me!" }
      ]
    }
  ]
}
```
