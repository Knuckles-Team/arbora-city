# GAME-ASSET-VOICE — NPC voice line and dynamic voice specification

Owner: arbora-city.
Cross-repo IDs: `CITY-KIT-R001` (kit palette).
Public provenance: this specification.

## Outcome

Every NPC in Arbora City has a voice library with categorized lines for greetings, commerce, warnings, storytelling, and more. Voice lines are generated per gender/age/region archetype, and the engine handles proximity volume, occlusion muffling, zone variety, and reputation-based response selection.

## Global Audio Baseline

| Property | Value |
|----------|-------|
| Format (source) | WAV (studio recording) |
| Format (runtime) | Ogg Vorbis at 128 kbps |
| Sample Rate | 44.1 kHz |
| Bit Depth | 16-bit |
| Channels | Mono |
| Max Duration | 3.0 s per line (average 0.8–1.5 s) |
| Peak Level | 0 dBFS |
| RMS Target | -18 dBFS |
| Name Convention | `voice.<npc_type>.<category>.<instance>` |

## 1. NPC Voice Categories

Each category contains at least 10 voice lines. Every line is a distinct recording (not synthesized text-to-speech).

### 1.1 Greetings

| # | Asset ID | Line Text | Description | Avg Duration |
|---|----------|-----------|-------------|-------------|
| 1 | `voice.greeting.hello` | "Hello there." | Standard greeting | 0.7 s |
| 2 | `voice.greeting.hi` | "Hey." | Casual greeting | 0.5 s |
| 3 | `voice.greeting.hey` | "Hey, stranger." | Friendly approach | 0.8 s |
| 4 | `voice.greeting.welcome` | "Welcome to the block." | Hospitality greeting | 1.0 s |
| 5 | `voice.greeting.good-morning` | "Morning, sunshine." | Morning greeting | 0.8 s |
| 6 | `voice.greeting.good-evening` | "Evening." | Evening greeting | 0.6 s |
| 7 | `voice.greeting.howdy` | "Howdy." | Regional greeting | 0.5 s |
| 8 | `voice.greeting.hello-there` | "Well hello there." | Warm greeting | 0.9 s |
| 9 | `voice.greeting.greetings` | "Greetings." | Formal greeting | 0.7 s |
| 10 | `voice.greeting.look-who` | "Look who it is!" | Recognition greeting | 0.9 s |
| 11 | `voice.greeting.good-afternoon` | "Good afternoon." | Afternoon greeting | 0.8 s |
| 12 | `voice.greeting.nice-day` | "Nice day we're having." | Conversational opener | 1.1 s |

### 1.2 Shop (Merchant / Vendor)

| # | Asset ID | Line Text | Description | Avg Duration |
|---|----------|-----------|-------------|-------------|
| 13 | `voice.shop.what-do-you-need` | "What can I get for you?" | Open question | 1.0 s |
| 14 | `voice.shop.how-can-help` | "How can I help?" | General offer | 0.7 s |
| 15 | `voice.shop.that-will-be` | "That'll be twenty credits." | Price quote | 1.0 s |
| 16 | `voice.shop.thanks-coming-back` | "Thanks for coming back." | Repeat customer | 1.0 s |
| 17 | `voice.shop.have-a-look` | "Take a look around." | Browse invitation | 0.9 s |
| 18 | `voice.shop.best-price` | "Best price in town." | Sales pitch | 0.9 s |
| 19 | `voice.shop.new-stock` | "Just got some fresh stock." | New inventory | 1.1 s |
| 20 | `voice.shop.worth-it` | "Worth every credit." | Value statement | 0.8 s |
| 21 | `voice.shop.last-one` | "This one's a last one." | Scarcity hint | 0.9 s |
| 22 | `voice.shop.fair-trade` | "Fair trade, I promise." | Trust builder | 1.0 s |
| 23 | `voice.shop.coming-through` | "Coming right up!" | Transaction start | 0.8 s |
| 24 | `voice.shop.change` | "Here's your change." | Transaction end | 0.8 s |

### 1.3 Warning

| # | Asset ID | Line Text | Description | Avg Duration |
|---|----------|-----------|-------------|-------------|
| 25 | `voice.shop.watch-out` | "Watch out!" | Immediate danger | 0.5 s |
| 26 | `voice.shop.get-out` | "Get out of here!" | Urgent command | 0.6 s |
| 27 | `voice.shop.dont-go-there` | "Don't go down that alley." | Prohibition | 0.9 s |
| 28 | `voice.shop.careful` | "Be careful down there." | Cautious advice | 1.0 s |
| 29 | `voice.shop.run` | "Run!" | Panic command | 0.4 s |
| 30 | `voice.shop.bad-area` | "That's not a place for visitors." | Area warning | 1.2 s |
| 31 | `voice.shop.stay-quiet` | "Stay quiet if you value your neck." | Stealth warning | 1.1 s |
| 32 | `voice.shop.see-who` | "See who's coming." | Alert companion | 0.9 s |
| 33 | `voice.shop.hide-now` | "Get out of sight, now." | Urgent hide command | 1.0 s |
| 34 | `voice.shop.not-worth-it` | "That's not worth dying for." | Risk assessment | 1.0 s |
| 35 | `voice.shop.its-a-trap` | "It's a trap!" | Realization warning | 0.7 s |
| 36 | `voice.shop.lose-your-crowns` | "Lose your crowns if you stay." | Threat warning | 1.1 s |

### 1.4 Story (Backstory / Lore)

| # | Asset ID | Line Text | Description | Avg Duration |
|---|----------|-----------|-------------|-------------|
| 37 | `voice.story.let-me-tell` | "Let me tell you somethin'." | Story opener | 1.0 s |
| 38 | `voice.story.back-in-the-day` | "Back in the day, this place was different." | Nostalgic opener | 1.3 s |
| 39 | `voice.story.i-remember` | "I remember when..." | Memory recollection | 1.2 s |
| 40 | `voice.story.when-i-was-young` | "When I was young, I used to..." | Youthful memory | 1.4 s |
| 41 | `voice.story.young-pup` | "You remind me of a young pup I knew." | Comparison story | 1.3 s |
| 42 | `voice.story.long-time` | "Ain't nobody talked to me in a long time." | Conversation starter | 1.4 s |
| 43 | `voice.story.wild-times` | "Those were wild times." | Reflection on past | 0.9 s |
| 44 | `voice.story.never-forgot` | "Never could forget that day." | Memory anchor | 1.1 s |
| 45 | `voice.story.they-said` | "They said it couldn't be done." | Defiance story | 1.2 s |
| 46 | `voice.story.least-they-can` | "Least they could've done was warn us." | Regret / hindsight | 1.3 s |
| 47 | `voice.story.story-within-story` | "I'll tell you the whole story... someday." | Hook for future | 1.3 s |
| 48 | `voice.story.its-a-long-one` | "It's a long one, but stick with me." | Story commitment | 1.2 s |

### 1.5 Idle (Ambient NPC murmurs)

| # | Asset ID | Line Text | Description | Avg Duration |
|---|----------|-----------|-------------|-------------|
| 49 | `voice.idle.hmm` | "Hm..." | Thoughtful pause | 0.6 s |
| 50 | `voice.idle.oh` | "Oh..." | Mild surprise | 0.5 s |
| 51 | `voice.idle.well` | "Well..." | Pondering | 0.5 s |
| 52 | `voice.idle.you-know` | "You know?" | Rhetorical question | 0.6 s |
| 53 | `voice.idle.i-say` | "I say..." | Opinion starter | 0.5 s |
| 54 | `voice.idle.shrug` | "*sigh*" | Involuntary exhale | 0.5 s |
| 55 | `voice.idle.mutter` | "*mumble*mumble*" | Under breath murmur | 0.6 s |
| 56 | `voice.idle.yawn` | "*yawn*" | Tired exhalation | 0.8 s |
| 57 | `voice.idle.murmur-yes` | "Yeah..." | Agreeable murmur | 0.5 s |
| 58 | `voice.idle.murmur-no` | "Nah..." | Disagreeable murmur | 0.5 s |
| 59 | `voice.idle.murmur-think` | "I dunno..." | Uncertain response | 0.7 s |
| 60 | `voice.idle.murmur-well` | "Eh..." | Unenthusiastic response | 0.5 s |

### 1.6 Combat

| # | Asset ID | Line Text | Description | Avg Duration |
|---|----------|-----------|-------------|-------------|
| 61 | `voice.combat.here-they-come` | "Here they come!" | Enemy approach alert | 0.8 s |
| 62 | `voice.combat.cover-me` | "Cover me!" | Tactical command | 0.7 s |
| 63 | `voice.combat.flanking-left` | "Flanking left!" | Position callout | 0.8 s |
| 64 | `voice.combat.falling-back` | "Falling back!" | Retreat order | 0.8 s |
| 65 | `voice.combat.down` | "I'm down!" | Critical injury | 0.5 s |
| 66 | `voice.combat.get-down` | "Get down!" | Danger call | 0.6 s |
| 67 | `voice.combat.taking-fire` | "Taking fire!" | Under attack | 0.8 s |
| 68 | `voice.combat.reloading` | "I'm reloading!" | Status callout | 0.8 s |
| 69 | `voice.combat.see-one` | "I see one!" | Enemy spotted | 0.6 s |
| 70 | `voice.combat.theyre-flanking` | "They're flanking us!" | Position alert | 0.9 s |
| 71 | `voice.combat.somewhere` | "Somewhere in there." | Vague enemy location | 0.9 s |
| 72 | `voice.combat.moving` | "Moving!" | Action announcement | 0.4 s |

### 1.7 Distress

| # | Asset ID | Line Text | Description | Avg Duration |
|---|----------|-----------|-------------|-------------|
| 73 | `voice.distress.help` | "Help!" | Basic distress call | 0.4 s |
| 74 | `voice.distress.please` | "Please..." | Begging tone | 0.5 s |
| 75 | `voice.distress.anyone` | "Anyone there?" | Desperate search | 0.8 s |
| 76 | `voice.distress.hurry` | "Hurry!" | Urgent need | 0.4 s |
| 77 | `voice.distress.dont` | "Don't!" | Plea to stop | 0.3 s |
| 78 | `voice.distress.pain` | "Agh!" | Pain cry | 0.4 s |
| 79 | `voice.distress.no-no` | "No, no, no..." | Despair | 0.9 s |
| 80 | `voice.distress.makesense` | "Make sense!" | Plea for understanding | 0.9 s |
| 81 | `voice.distress.why` | "Why would you do that?" | Betrayal reaction | 1.2 s |
| 82 | `voice.distress.past-help` | "I've helped you before!" | Appealing to past | 1.0 s |
| 83 | `voice.distress.leaving` | "Don't leave me!" | Abandonment fear | 0.9 s |
| 84 | `voice.distress.finally` | "*sobs*... finally..." | Relief after distress | 1.4 s |

### 1.8 Farewell

| # | Asset ID | Line Text | Description | Avg Duration |
|---|----------|-----------|-------------|-------------|
| 85 | `voice.farewell.good-bye` | "Goodbye." | Standard farewell | 0.7 s |
| 86 | `voice.farewell.see-you` | "See you around." | Casual farewell | 0.8 s |
| 87 | `voice.farewell.take-care` | "Take care of yourself." | Caring farewell | 1.0 s |
| 88 | `voice.farewell.be-careful` | "Be careful." | Protective farewell | 0.8 s |
| 89 | `voice.farewell.until-next-time` | "Until next time." | Hopeful farewell | 1.0 s |
| 90 | `voice.farewell.see-you-later` | "See you later, then." | Standard departure | 0.9 s |
| 91 | `voice.farewell.come-back` | "Come back and see me." | Invitation to return | 0.9 s |
| 92 | `voice.farewell.sure-it` | "Sure it's been good." | Reflective farewell | 0.9 s |
| 93 | `voice.farewell.stay-safe` | "Stay safe out there." | Protective farewell | 0.9 s |
| 94 | `voice.farewell.bye-bye` | "Bye-bye!" | Light farewell | 0.6 s |
| 95 | `voice.farewell.wrong-way` | "You're heading the wrong way." | Final advice | 1.2 s |
| 96 | `voice.farewell.hope-best` | "Hope for the best." | Philosophical goodbye | 1.1 s |

### 1.9 Emotion (Reactive vocalizations)

| # | Asset ID | Line Text | Description | Avg Duration |
|---|----------|-----------|-------------|-------------|
| 97 | `voice.emotion.laugh` | "*laugh*" | Genuine laughter | 0.8 s |
| 98 | `voice.emotion.sigh` | "*sigh*" | Deep exhale | 0.6 s |
| 99 | `voice.emotion.cry` | "*cry*" | Crying / sobbing | 1.2 s |
| 100 | `voice.emotion.yelp` | "*yelp*" | Sharp pain cry | 0.4 s |
| 101 | `voice.emotion.groan` | "*groan*" | Strain / frustration | 0.5 s |
| 102 | `voice.emotion.grunt` | "*grunt*" | Effort exertion | 0.3 s |
| 103 | `voice.emotion.cheer` | "*cheer*" | Happy shout | 0.7 s |
| 104 | `voice.emotion.cursing` | "*cursing*" | Frustrated expletives | 1.0 s |
| 105 | `voice.emotion.gasp` | "*gasps*" | Sudden surprise | 0.4 s |
| 106 | `voice.emotion.murmur-yes` | "Yeah..." | Confirming murmur | 0.5 s |
| 107 | `voice.emotion.murmur-no` | "No way..." | Disbelief murmur | 0.6 s |
| 108 | `voice.emotion.whisper` | "*whisper*" | Soft speech | 0.8 s |

## 2. NPC Voice Types (Archetypes)

Each archetype maps a voice quality and delivery style. The same category lines above are re-recorded per archetype to produce unique voice identity while preserving the same line semantics.

### 2.1 Male — Young

| # | Asset ID | Archetype | Voice Quality | Line Style |
|---|----------|-----------|---------------|-----------|
| 109 | `voice.male.young.street-slang-01` | Street-slang, energetic | Youthful, fast-paced, slang-heavy | Lines delivered with energy and street vernacular |
| 110 | `voice.male.young.street-slang-02` | Same archetype, alternate | Same quality, alternate takes | Same line, different delivery |

### 2.2 Male — Middle

| # | Asset ID | Archetype | Voice Quality | Line Style |
|---|----------|-----------|---------------|-----------|
| 111 | `voice.male.middle.measured-01` | Measured, experienced | Deeper, deliberate pacing, authoritative | Lines delivered with gravitas and calm confidence |
| 112 | `voice.male.middle.measured-02` | Same archetype, alternate | Same quality, alternate takes | Same line, different delivery |

### 2.3 Male — Old

| # | Asset ID | Archetype | Voice Quality | Line Style |
|---|----------|-----------|---------------|-----------|
| 113 | `voice.male.old.formal-01` | Formal, wise | Older voice, slower pace, formal diction | Lines delivered with dignity and measured tone |
| 114 | `voice.male.old.formal-02` | Same archetype, alternate | Same quality, alternate takes | Same line, different delivery |

### 2.4 Female — Young

| # | Asset ID | Archetype | Voice Quality | Line Style |
|---|----------|-----------|---------------|-----------|
| 115 | `voice.female.young.bright-01` | Bright, quick | Youthful, energetic, higher pitch | Lines delivered with warmth and liveliness |
| 116 | `voice.female.young.bright-02` | Same archetype, alternate | Same quality, alternate takes | Same line, different delivery |

### 2.5 Female — Middle

| # | Asset ID | Archetype | Voice Quality | Line Style |
|---|----------|-----------|---------------|-----------|
| 117 | `voice.female.middle.warm-01` | Warm, authoritative | Mature, rich, confident tone | Lines delivered with authority and warmth |
| 118 | `voice.female.middle.warm-02` | Same archetype, alternate | Same quality, alternate takes | Same line, different delivery |

### 2.6 Female — Old

| # | Asset ID | Archetype | Voice Quality | Line Style |
|---|----------|-----------|---------------|-----------|
| 119 | `voice.female.old.gentle-01` | Gentle, grandmotherly | Soft, older, nurturing | Lines delivered with tenderness and care |
| 120 | `voice.female.old.gentle-02` | Same archetype, alternate | Same quality, alternate takes | Same line, different delivery |

### Voice Type Selection Rules

| Rule | Description |
|------|-------------|
| **Archetype pool** | Each NPC is assigned one archetype at creation. The archetype determines which variant (01 or 02) of each line is selected randomly. |
| **Line variety** | A single archetype has at least 10 lines per category (2 variants each). Across all 6 archetypes, each category has 72 unique line recordings. |
| **Contextual override** | During distress or combat, the voice may shift to a more intense register regardless of archetype. |

## 3. Dynamic Voice System

### 3.1 Proximity-Based Volume

| Player Distance | Volume Modifier |
|-----------------|-----------------|
| 0–1 m | +6 dB (close, clear) |
| 1–3 m | +0 dB (normal) |
| 3–6 m | -6 dB (soft) |
| 6–12 m | -12 dB (muffled) |
| 12–20 m | -18 dB (distant) |
| 20+ m | -24 dB (barely audible) |

### 3.2 Occlusion-Based Muffling

| Obstacle Type | Attenuation | EQ Filter |
|---------------|-------------|-----------|
| None (line of sight) | 0 dB | None |
| Open doorway | -2 dB | None |
| Thin wall (drywall) | -4 dB | High-cut 4 kHz |
| Thick wall (concrete) | -8 dB | High-cut 2 kHz |
| Closed door | -10 dB | High-cut 1.5 kHz |
| Multiple walls | -14 dB | High-cut 1 kHz |
| Underground / enclosed | -6 dB | High-cut 2.5 kHz |

### 3.3 Zone-Based Variety

Each zone assigns a subset of NPC voice lines to prevent repetition and reinforce the environment's character.

| Zone Type | Line Variety Factor | Notes |
|-----------|--------------------|-------|
| Residential | 30% of total pool per interaction | Limited variety, repeat lines acceptable |
| Commercial | 60% of total pool per interaction | High variety expected |
| Industrial | 40% of total pool per interaction | Moderate variety |
| Civic | 70% of total pool per interaction | High variety, diverse NPCs |
| Park | 50% of total pool per interaction | Moderate variety |
| Waterfront | 40% of total pool per interaction | Moderate variety |
| Underground | 20% of total pool per interaction | Low variety, sparse NPCs |

**Randomization**: Each NPC interaction selects a random line from the archetype's pool, weighted by zone and reputation modifiers. The same NPC is unlikely to repeat a line within 10 interactions.

### 3.4 Reputation-Based Response

The player's reputation with each NPC (or faction) affects which lines are available and the tone of delivery.

| Reputation Level | Line Modifier | Examples |
|-----------------|---------------|----------|
| **Friendly (75–100)** | Warm greetings, bonus dialogue lines | Extra greetings, longer stories, helpful tips |
| **Neutral (-25 to 74)** | Standard line pool | Base line sets as defined above |
| **Hostile (-100 to -26)** | Suspicious/curt lines | Shorter responses, fewer greetings, more warnings |
| **Wanted** | Aggressive/alarmed | "Thief!" alerts, calls for guards, combat lines prioritized |
| **Faction ally** | In-group slang, loyalty lines | Faction-specific greetings, cooperative combat lines |

**Reputation modifiers per category**:

| Category | Friendly Effect | Hostile Effect |
|----------|-----------------|----------------|
| Greetings | +2 bonus lines, warmer tone | -50% chance of greeting, curt responses |
| Shop | +2 bonus dialogue, better prices | Refusal to trade, demands payment upfront |
| Warning | More detailed warnings | Fewer warnings, may not alert |
| Story | +3 bonus lore lines | No story sharing |
| Idle | Longer/more varied murmurs | Ignoring player, no idle vocalizations |
| Combat | +2 bonus tactical lines | Ineffective coordination, panic lines |
| Distress | Longer/better distress calls | Quick/short distress, may not call out |
| Farewell | Extended goodbyes, promises to return | "Glad you're gone" variants |
| Emotion | Richer emotional range | Suppressed or exaggerated emotions |

## Asset Count Summary

| Category | Lines per Archetype | Archetypes | Total Unique Lines |
|----------|---------------------|------------|-------------------|
| Greetings | 12 | 6 | 72 |
| Shop | 12 | 6 | 72 |
| Warning | 12 | 6 | 72 |
| Story | 12 | 6 | 72 |
| Idle | 12 | 6 | 72 |
| Combat | 12 | 6 | 72 |
| Distress | 12 | 6 | 72 |
| Farewell | 12 | 6 | 72 |
| Emotion | 12 | 6 | 72 |
| **Total** | **108 lines per archetype** | 6 archetypes | **648** |

## User Scenarios & Testing

### User Story 1 — Proximity-based voice volume

A game dev places an NPC 5 meters from the player and verifies the voice volume.

**Acceptance Scenarios**:

1. **Given** an NPC is 2 m from the player, **When** the NPC says `voice.greeting.hello`, **Then** the line plays at +0 dB with no occlusion filtering.
2. **Given** the NPC moves 15 m away, behind a concrete wall, **When** the NPC says `voice.greeting.hello`, **Then** the line plays at -24 dB with high-cut at 1 kHz (multiple walls).

### User Story 2 — Reputation affects NPC dialogue

A game dev becomes hostile with a shopkeeper and observes changed dialogue.

**Acceptance Scenarios**:

1. **Given** the player has hostile reputation with a shopkeeper, **When** the player approaches the shop, **Then** the shopkeeper plays `voice.greeting` only 50% of the time, and the greeting tone is curt (hostile variant).
2. **Given** hostile reputation, **When** the player opens the shop window, **Then** the shopkeeper plays `voice.shop` refusal lines instead of standard pricing lines.

### User Story 3 — Zone variety prevents line repetition

A game dev interacts with the same NPC multiple times and hears variety.

**Acceptance Scenarios**:

1. **Given** a player talks to the same NPC 10 times in a commercial zone, **Then** at most 1 repeated line occurs, drawn from the zone's 60% variety pool.
2. **Given** a player talks to the same NPC 10 times in a residential zone, **Then** up to 3 repeated lines may occur, drawn from the zone's 30% variety pool.

## Requirements

- **FR-001**: All voice lines are 44.1 kHz, 16-bit WAV mono source files. Rows: `GAME-ASSET-VOICE-R001`, `GAME-ASSET-VOICE-R002`.
- **FR-002**: All voice lines are ≤ 3.0 seconds. Rows: `GAME-ASSET-VOICE-R003`, `GAME-ASSET-VOICE-R004`.
- **FR-003**: Every voice category has at least 12 lines per archetype. Rows: `GAME-ASSET-VOICE-R005`, `GAME-ASSET-VOICE-R006`.
- **FR-004**: All 6 voice archetypes have unique recordings for every category line (72 unique per category total). Rows: `GAME-ASSET-VOICE-R007`, `GAME-ASSET-VOICE-R008`.
- **FR-005**: Proximity volume follows the defined dB table (0–20+ m). Rows: `GAME-ASSET-VOICE-R009`, `GAME-ASSET-VOICE-R010`.
- **FR-006**: Occlusion applies both attenuation and EQ high-cut filtering based on the obstacle table. Rows: `GAME-ASSET-VOICE-R011`, `GAME-ASSET-VOICE-R012`.
- **FR-007**: Line variety is zone-dependent (Residential 30%, Commercial 60%, etc.) and limits repeated lines within a session. Rows: `GAME-ASSET-VOICE-R013`, `GAME-ASSET-VOICE-R014`.
- **FR-008**: Reputation modifies available lines and delivery tone: Friendly adds lines, Hostile removes lines and changes tone. Rows: `GAME-ASSET-VOICE-R015`, `GAME-ASSET-VOICE-R016`.
- **FR-009**: All runtime voice uses Ogg Vorbis at 128 kbps. Rows: `GAME-ASSET-VOICE-R017`, `GAME-ASSET-VOICE-R018`.
