# GAME-ASSET-ANIMATIONS-CHARACTER-COMBAT — Combat animation set

Owner: arbora-city.
Cross-repo IDs: `CITY-KIT-R001` (kit palette), `CONN-BLENDER-CONNECTOR-CONTENT-R008` (Blender review), `GAME-ASSET-WEAPONS-R003` (weapon poly budgets).
Public provenance: this specification.

## Outcome

All combat animations for characters are created through the Blender connector pipeline. Each animation includes start/end frames, hit frames, damage frames (where applicable), blend time, and state transitions. Attack animations are keyed to weapon types, block animations are per weapon type, and dodge animations cover all four cardinal directions. Death animations cover three death poses (fall forward, fall back, fall side).

## Asset Categories

| Category | Count | Description |
|----------|-------|-------------|
| `anim.char.combat.idle` | 1 | Idle combat stance |
| `anim.char.combat.attack.punch` | 1 | Melee punch |
| `anim.char.combat.attack.slash` | 1 | Melee slash (sword, knife, bat) |
| `anim.char.combat.attack.thrust` | 1 | Melee thrust (spear, crowbar) |
| `anim.char.combat.block` | 4 | Block (front, low, high, side) |
| `anim.char.combat.dodge` | 4 | Dodge roll (forward, back, left, right) |
| `anim.char.combat.hit` | 4 | Hit reaction (front, back, left, right) |
| `anim.char.combat.death` | 3 | Death (forward, back, side) |

### Animation Naming Convention

All animation IDs follow the pattern: `anim.char.combat.<sub>.<variant>`

## State Machine

```
                    [idle combat]
                         │
              ┌──────────┼──────────┐
              ▼          ▼          ▼
          [attack]   [block]   [dodge]
              │          │        │
              ▼          │        ▼
           [hit] ◄───────┘    [land]
              │                  │
              ▼                  ▼
           [death] ◄──────── [idle combat]
```

## Animation Details

### anim.char.combat.idle — Idle combat stance

| Property | Value |
|----------|-------|
| Start Frame | 0 |
| End Frame | 24 |
| Loop Frames | 0–24 (seamless loop) |
| Duration | 1.0 s at 24 fps |
| Blend Time In | 0.2 s |
| Blend Time Out | 0.15 s |
| Movement State | idle combat — weapon-ready stance |
| Bone Overrides | spine upright with 5° forward lean, arms holding weapon ready (front guard), weight shifts ±3° between feet, subtle head tracking (±5°) |
| Palette | kit palette |
| Weapon Socket | `weapon_held` — references current equipped weapon |
| Output | `anim.char.combat.idle.glb` |

**Blender tool calls**:
1. `blender_execute_blender_code` — idle combat keyframes 0–24 on armature.
2. `blender_rig_animate` — action `idle_combat`, frame range 0–24.
3. `blender_review` — loop check, palette, bone structure compliance.
4. `blender_execute_blender_code` — export GLB with animation.

### anim.char.combat.attack.punch — Melee punch

| Property | Value |
|----------|-------|
| Start Frame | 0 |
| End Frame | 16 |
| Loop Frames | N/A (one-shot) |
| Duration | 0.67 s at 24 fps |
| Blend Time In | 0.1 s |
| Blend Time Out | 0.15 s |
| Movement State | attack — punch strike |
| Hit Frame | 6 (recoil to target) |
| Damage Frame | 7–8 (impact hold, 2 frames) |
| Recovery Frame | 12–15 (wind down) |
| Bone Overrides | wind-up frames 0–3 (draw back arm), thrust frames 4–6 (extend arm, torso twist 20°), impact frame 7–8 (body lunge forward), recovery 9–16 (return guard) |
| Palette | kit palette |
| Output | `anim.char.combat.attack.punch.glb` |

**Blender tool calls**:
1. `blender_execute_blender_code` — punch keyframes 0–16.
2. `blender_rig_animate` — action `attack_punch`, frame range 0–16.
3. `blender_review` — hit frame accuracy, palette, budget.
4. `blender_execute_blender_code` — export GLB.

### anim.char.combat.attack.slash — Melee slash

| Property | Value |
|----------|-------|
| Start Frame | 0 |
| End Frame | 20 |
| Loop Frames | N/A (one-shot) |
| Duration | 0.83 s at 24 fps |
| Blend Time In | 0.1 s |
| Blend Time Out | 0.2 s |
| Movement State | attack — diagonal slash (sword/knife/bat) |
| Hit Frame | 8 (blade reaches target) |
| Damage Frame | 9–10 (impact hold, 2 frames) |
| Recovery Frame | 14–18 (retract) |
| Bone Overrides | wind-up frames 0–4 (raise weapon to shoulder, torso twist 30°), swing frames 5–8 (full arc), impact 9–10 (follow-through), recover 11–20 (return guard) |
| Palette | kit palette |
| Weapon Socket | `weapon_held` — references slash-capable weapon |
| Output | `anim.char.combat.attack.slash.glb` |

**Blender tool calls**:
1. `blender_execute_blender_code` — slash keyframes 0–20.
2. `blender_rig_animate` — action `attack_slash`, frame range 0–20.
3. `blender_review` — hit frame, arc sweep, palette.
4. `blender_execute_blender_code` — export GLB.

### anim.char.combat.attack.thrust — Melee thrust

| Property | Value |
|----------|-------|
| Start Frame | 0 |
| End Frame | 18 |
| Loop Frames | N/A (one-shot) |
| Duration | 0.75 s at 24 fps |
| Blend Time In | 0.1 s |
| Blend Time Out | 0.15 s |
| Movement State | attack — forward thrust (spear/crowbar) |
| Hit Frame | 7 (weapon tip reaches target) |
| Damage Frame | 8–9 (impact, 2 frames) |
| Recovery Frame | 12–16 (retract) |
| Bone Overrides | wind-up frames 0–3 (pull back, both hands on weapon, torso lean back 10°), thrust frames 4–7 (lunge forward, arms extend fully), impact 8–9 (drive forward), recover 10–18 (step back) |
| Palette | kit palette |
| Weapon Socket | `weapon_held` — references thrust-capable weapon |
| Output | `anim.char.combat.attack.thrust.glb` |

**Blender tool calls**:
1. `blender_execute_blender_code` — thrust keyframes 0–18.
2. `blender_rig_animate` — action `attack_thrust`, frame range 0–18.
3. `blender_review` — hit frame, palette, budget.
4. `blender_execute_blender_code` — export GLB.

### anim.char.combat.block.front — Front block

| Property | Value |
|----------|-------|
| Start Frame | 0 |
| End Frame | 8 |
| Loop Frames | 0–8 (idle loop while blocking) |
| Duration | 0.33 s at 24 fps |
| Blend Time In | 0.1 s |
| Blend Time Out | 0.15 s |
| Movement State | block — front guard |
| Bone Overrides | both hands raised to chest level, weapon centered in front of torso, shoulders rolled forward, spine lean 5° back |
| Palette | kit palette |
| Weapon Socket | `weapon_held` — all weapon types |
| Output | `anim.char.combat.block.front.glb` |

**Blender tool calls**:
1. `blender_execute_blender_code` — block keyframes 0–8.
2. `blender_rig_animate` — action `block_front`, frame range 0–8.
3. `blender_review` — loop, palette, bone.
4. `blender_execute_blender_code` — export GLB.

### anim.char.combat.block.low — Low block

| Property | Value |
|----------|-------|
| Start Frame | 0 |
| End Frame | 8 |
| Loop Frames | 0–8 (idle loop while blocking) |
| Duration | 0.33 s at 24 fps |
| Blend Time In | 0.1 s |
| Blend Time Out | 0.15 s |
| Movement State | block — low guard (defend against kicks/lower attacks) |
| Bone Overrides | weapon held at hip/waist level, one arm forward, other arm guarding ribs, knees bent 15°, spine lean 10° forward |
| Palette | kit palette |
| Weapon Socket | `weapon_held` |
| Output | `anim.char.combat.block.low.glb` |

**Blender tool calls**:
1. `blender_execute_blender_code` — keyframes 0–8.
2. `blender_rig_animate` — action `block_low`.
3. `blender_review` — loop, palette.
4. `blender_execute_blender_code` — export GLB.

### anim.char.combat.block.high — High block

| Property | Value |
|----------|-------|
| Start Frame | 0 |
| End Frame | 8 |
| Loop Frames | 0–8 (idle loop while blocking) |
| Duration | 0.33 s at 24 fps |
| Blend Time In | 0.1 s |
| Blend Time Out | 0.15 s |
| Movement State | block — high guard (defend against overhead strikes) |
| Bone Overrides | weapon raised above head, arms fully extended upward, spine upright, slight shoulder elevation |
| Palette | kit palette |
| Weapon Socket | `weapon_held` |
| Output | `anim.char.combat.block.high.glb` |

**Blender tool calls**:
1. `blender_execute_blender_code` — keyframes 0–8.
2. `blender_rig_animate` — action `block_high`.
3. `blender_review` — loop, palette.
4. `blender_execute_blender_code` — export GLB.

### anim.char.combat.block.side — Side block

| Property | Value |
|----------|-------|
| Start Frame | 0 |
| End Frame | 8 |
| Loop Frames | 0–8 (idle loop while blocking) |
| Duration | 0.33 s at 24 fps |
| Blend Time In | 0.1 s |
| Blend Time Out | 0.15 s |
| Movement State | block — side guard (defend against flank attacks) |
| Bone Overrides | weapon held to one side (right side default), torso twisted 15° away, supporting arm at ribs, knees angled |
| Palette | kit palette |
| Weapon Socket | `weapon_held` |
| Output | `anim.char.combat.block.side.glb` |

**Blender tool calls**:
1. `blender_execute_blender_code` — keyframes 0–8.
2. `blender_rig_animate` — action `block_side`.
3. `blender_review` — loop, palette.
4. `blender_execute_blender_code` — export GLB.

### anim.char.combat.dodge.forward — Dodge roll forward

| Property | Value |
|----------|-------|
| Start Frame | 0 |
| End Frame | 24 |
| Loop Frames | N/A (one-shot) |
| Duration | 1.0 s at 24 fps |
| Blend Time In | 0.1 s |
| Blend Time Out | 0.2 s |
| Movement State | dodge — rolls forward to evade |
| Bone Overrides | crouch at frame 2, tuck into ball at frame 4, roll cycle frames 6–18 (body rotates forward), unroll at frame 20, stand up by frame 24 |
| Palette | kit palette |
| Output | `anim.char.combat.dodge.forward.glb` |

**Blender tool calls**:
1. `blender_execute_blender_code` — dodge keyframes 0–24.
2. `blender_rig_animate` — action `dodge_forward`, frame range 0–24.
3. `blender_review` — roll arc, palette.
4. `blender_execute_blender_code` — export GLB.

### anim.char.combat.dodge.backward — Dodge roll backward

| Property | Value |
|----------|-------|
| Start Frame | 0 |
| End Frame | 24 |
| Loop Frames | N/A (one-shot) |
| Duration | 1.0 s at 24 fps |
| Blend Time In | 0.1 s |
| Blend Time Out | 0.2 s |
| Movement State | dodge — rolls backward to evade |
| Bone Overrides | crouch at frame 2, tuck at frame 4, roll cycle frames 6–18 (body rotates backward), unroll at frame 20, stand up by frame 24 |
| Palette | kit palette |
| Output | `anim.char.combat.dodge.backward.glb` |

**Blender tool calls**:
1. `blender_execute_blender_code` — keyframes 0–24.
2. `blender_rig_animate` — action `dodge_backward`.
3. `blender_review` — roll arc, palette.
4. `blender_execute_blender_code` — export GLB.

### anim.char.combat.dodge.left — Dodge roll left

| Property | Value |
|----------|-------|
| Start Frame | 0 |
| End Frame | 24 |
| Loop Frames | N/A (one-shot) |
| Duration | 1.0 s at 24 fps |
| Blend Time In | 0.1 s |
| Blend Time Out | 0.2 s |
| Movement State | dodge — rolls to the left side |
| Bone Overrides | crouch at frame 2, tuck at frame 4, side-roll cycle frames 6–18 (body rotates left), unroll at frame 20, stand up by frame 24 |
| Palette | kit palette |
| Output | `anim.char.combat.dodge.left.glb` |

**Blender tool calls**:
1. `blender_execute_blender_code` — keyframes 0–24.
2. `blender_rig_animate` — action `dodge_left`.
3. `blender_review` — roll arc, palette.
4. `blender_execute_blender_code` — export GLB.

### anim.char.combat.dodge.right — Dodge roll right

| Property | Value |
|----------|-------|
| Start Frame | 0 |
| End Frame | 24 |
| Loop Frames | N/A (one-shot) |
| Duration | 1.0 s at 24 fps |
| Blend Time In | 0.1 s |
| Blend Time Out | 0.2 s |
| Movement State | dodge — rolls to the right side |
| Bone Overrides | crouch at frame 2, tuck at frame 4, side-roll cycle frames 6–18 (body rotates right), unroll at frame 20, stand up by frame 24 |
| Palette | kit palette |
| Output | `anim.char.combat.dodge.right.glb` |

**Blender tool calls**:
1. `blender_execute_blender_code` — keyframes 0–24.
2. `blender_rig_animate` — action `dodge_right`.
3. `blender_review` — roll arc, palette.
4. `blender_execute_blender_code` — export GLB.

### anim.char.combat.hit.front — Hit reaction from front

| Property | Value |
|----------|-------|
| Start Frame | 0 |
| End Frame | 20 |
| Loop Frames | N/A (one-shot) |
| Duration | 0.83 s at 24 fps |
| Blend Time In | 0.05 s |
| Blend Time Out | 0.2 s |
| Movement State | hit — reacts to damage from front |
| Bone Overrides | impact at frame 0 (body jerks back, spine arch 15°), stagger frames 1–4 (step back), recovery frames 5–15 (regain stance), settle at frame 20 |
| Palette | kit palette |
| Output | `anim.char.combat.hit.front.glb` |

**Blender tool calls**:
1. `blender_execute_blender_code` — hit keyframes 0–20.
2. `blender_rig_animate` — action `hit_front`.
3. `blender_review` — impact frame, palette.
4. `blender_execute_blender_code` — export GLB.

### anim.char.combat.hit.back — Hit reaction from back

| Property | Value |
|----------|-------|
| Start Frame | 0 |
| End Frame | 20 |
| Loop Frames | N/A (one-shot) |
| Duration | 0.83 s at 24 fps |
| Blend Time In | 0.05 s |
| Blend Time Out | 0.2 s |
| Movement State | hit — reacts to damage from behind |
| Bone Overrides | impact at frame 0 (body jerks forward, faceplant risk), stumble frames 1–6 (lose balance, forward fall), recover frames 7–15 (regain stance), settle at frame 20 |
| Palette | kit palette |
| Output | `anim.char.combat.hit.back.glb` |

**Blender tool calls**:
1. `blender_execute_blender_code` — keyframes 0–20.
2. `blender_rig_animate` — action `hit_back`.
3. `blender_review` — impact frame, palette.
4. `blender_execute_blender_code` — export GLB.

### anim.char.combat.hit.left — Hit reaction from left

| Property | Value |
|----------|-------|
| Start Frame | 0 |
| End Frame | 20 |
| Loop Frames | N/A (one-shot) |
| Duration | 0.83 s at 24 fps |
| Blend Time In | 0.05 s |
| Blend Time Out | 0.2 s |
| Movement State | hit — reacts to damage from the left |
| Bone Overrides | impact at frame 0 (body falls left, spine tilt 20° left), stumble frames 1–5 (step/collapse left), recover frames 6–15 (stand upright), settle at frame 20 |
| Palette | kit palette |
| Output | `anim.char.combat.hit.left.glb` |

**Blender tool calls**:
1. `blender_execute_blender_code` — keyframes 0–20.
2. `blender_rig_animate` — action `hit_left`.
3. `blender_review` — impact frame, palette.
4. `blender_execute_blender_code` — export GLB.

### anim.char.combat.hit.right — Hit reaction from right

| Property | Value |
|----------|-------|
| Start Frame | 0 |
| End Frame | 20 |
| Loop Frames | N/A (one-shot) |
| Duration | 0.83 s at 24 fps |
| Blend Time In | 0.05 s |
| Blend Time Out | 0.2 s |
| Movement State | hit — reacts to damage from the right |
| Bone Overrides | impact at frame 0 (body falls right, spine tilt 20° right), stumble frames 1–5, recover frames 6–15, settle at frame 20 |
| Palette | kit palette |
| Output | `anim.char.combat.hit.right.glb` |

**Blender tool calls**:
1. `blender_execute_blender_code` — keyframes 0–20.
2. `blender_rig_animate` — action `hit_right`.
3. `blender_review` — impact frame, palette.
4. `blender_execute_blender_code` — export GLB.

### anim.char.combat.death.forward — Death fall forward

| Property | Value |
|----------|-------|
| Start Frame | 0 |
| End Frame | 36 |
| Loop Frames | N/A (one-shot) |
| Duration | 1.5 s at 24 fps |
| Blend Time In | 0.05 s |
| Blend Time Out | N/A (permanent) |
| Movement State | death — collapses forward onto ground |
| Bone Overrides | frame 0 (life leaves eyes, body jerks forward), frames 2–12 (fall forward, arms flail briefly), frames 14–24 (body contacts ground, limbs spread), frames 26–36 (settle, still) |
| Palette | kit palette — shirt color may darken slightly at death (frame 24+) |
| Output | `anim.char.combat.death.forward.glb` |

**Blender tool calls**:
1. `blender_execute_blender_code` — death keyframes 0–36.
2. `blender_rig_animate` — action `death_forward`, frame range 0–36.
3. `blender_review` — impact frame, final pose, palette.
4. `blender_execute_blender_code` — export GLB.

### anim.char.combat.death.back — Death fall back

| Property | Value |
|----------|-------|
| Start Frame | 0 |
| End Frame | 36 |
| Loop Frames | N/A (one-shot) |
| Duration | 1.5 s at 24 fps |
| Blend Time In | 0.05 s |
| Blend Time Out | N/A (permanent) |
| Movement State | death — collapses backward onto ground |
| Bone Overrides | frame 0 (body jerks back), frames 2–12 (fall backward, head hits ground), frames 14–24 (limbs spread, body flat), frames 26–36 (still) |
| Palette | kit palette |
| Output | `anim.char.combat.death.back.glb` |

**Blender tool calls**:
1. `blender_execute_blender_code` — keyframes 0–36.
2. `blender_rig_animate` — action `death_back`.
3. `blender_review` — impact frame, final pose, palette.
4. `blender_execute_blender_code` — export GLB.

### anim.char.combat.death.side — Death fall side

| Property | Value |
|----------|-------|
| Start Frame | 0 |
| End Frame | 36 |
| Loop Frames | N/A (one-shot) |
| Duration | 1.5 s at 24 fps |
| Blend Time In | 0.05 s |
| Blend Time Out | N/A (permanent) |
| Movement State | death — collapses onto side |
| Bone Overrides | frame 0 (body leans sideways), frames 2–12 (fall sideways, shoulder/hip hit ground), frames 14–24 (limbs splay, body on side), frames 26–36 (still) |
| Palette | kit palette |
| Output | `anim.char.combat.death.side.glb` |

**Blender tool calls**:
1. `blender_execute_blender_code` — keyframes 0–36.
2. `blender_rig_animate` — action `death_side`.
3. `blender_review` — impact frame, final pose, palette.
4. `blender_execute_blender_code` — export GLB.

## Requirements

- **FR-001**: All combat animations use the kit palette colors. Rows: `GAME-ASSET-ANIM-COMBAT-R001`, `GAME-ASSET-ANIM-COMBAT-R002`.
- **FR-002**: Attack animations have clearly defined hit frames and damage frames for engine synchronization. Rows: `GAME-ASSET-ANIM-COMBAT-R003`, `GAME-ASSET-ANIM-COMBAT-R004`.
- **FR-003**: Block animations exist for each weapon interaction type (front, low, high, side). Rows: `GAME-ASSET-ANIM-COMBAT-R005`, `GAME-ASSET-ANIM-COMBAT-R006`.
- **FR-004**: Dodge roll animations cover all four cardinal directions. Rows: `GAME-ASSET-ANIM-COMBAT-R007`, `GAME-ASSET-ANIM-COMBAT-R008`.
- **FR-005**: Hit reaction animations have direction-specific variants. Rows: `GAME-ASSET-ANIM-COMBAT-R009`, `GAME-ASSET-ANIM-COMBAT-R010`.
- **FR-006**: Death animations cover three fall directions (forward, back, side). Rows: `GAME-ASSET-ANIM-COMBAT-R011`, `GAME-ASSET-ANIM-COMBAT-R012`.
- **FR-007**: All animations export as GLB with embedded animation data. Rows: `GAME-ASSET-ANIM-COMBAT-R013`, `GAME-ASSET-ANIM-COMBAT-R014`.

## Asset inventory

| # | Asset ID | Category | Variant | Loop | Duration (s) | Frames |
|---|----------|----------|---------|------|--------------|--------|
| 1 | `anim.char.combat.idle` | idle | — | yes | 1.0 | 24 |
| 2 | `anim.char.combat.attack.punch` | attack | punch | no | 0.67 | 16 |
| 3 | `anim.char.combat.attack.slash` | attack | slash | no | 0.83 | 20 |
| 4 | `anim.char.combat.attack.thrust` | attack | thrust | no | 0.75 | 18 |
| 5 | `anim.char.combat.block.front` | block | front | yes | 0.33 | 8 |
| 6 | `anim.char.combat.block.low` | block | low | yes | 0.33 | 8 |
| 7 | `anim.char.combat.block.high` | block | high | yes | 0.33 | 8 |
| 8 | `anim.char.combat.block.side` | block | side | yes | 0.33 | 8 |
| 9 | `anim.char.combat.dodge.forward` | dodge | forward | no | 1.0 | 24 |
| 10 | `anim.char.combat.dodge.backward` | dodge | back | no | 1.0 | 24 |
| 11 | `anim.char.combat.dodge.left` | dodge | left | no | 1.0 | 24 |
| 12 | `anim.char.combat.dodge.right` | dodge | right | no | 1.0 | 24 |
| 13 | `anim.char.combat.hit.front` | hit | front | no | 0.83 | 20 |
| 14 | `anim.char.combat.hit.back` | hit | back | no | 0.83 | 20 |
| 15 | `anim.char.combat.hit.left` | hit | left | no | 0.83 | 20 |
| 16 | `anim.char.combat.hit.right` | hit | right | no | 0.83 | 20 |
| 17 | `anim.char.combat.death.forward` | death | forward | no | 1.5 | 36 |
| 18 | `anim.char.combat.death.back` | death | back | no | 1.5 | 36 |
| 19 | `anim.char.combat.death.side` | death | side | no | 1.5 | 36 |
