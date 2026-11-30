# GAME-ASSET-ANIMATIONS-CHARACTER-INTERACTION — Character interaction animation set

Owner: arbora-city.
Cross-repo IDs: `CITY-KIT-R001` (kit palette), `CONN-BLENDER-CONNECTOR-CONTENT-R008` (Blender review), `GAME-ASSET-PROPS-R005` (prop interaction).
Public provenance: this specification.

## Outcome

All character interaction animations are created through the Blender connector pipeline. Each interaction defines a clear start frame, end frame, and is available in three duration variants (quick, normal, long) to match gameplay context. Animations cover door interaction, inventory actions, vehicle entry/exit, and environmental interactions.

## Asset Categories

| Category | Count | Description |
|----------|-------|-------------|
| `anim.char.interact.open_door` | 1 | Open a door (pull/push) |
| `anim.char.interact.pick_up` | 1 | Pick up an item from ground |
| `anim.char.interact.drop` | 1 | Drop an item |
| `anim.char.interact.use_item` | 1 | Use an item (bandage, tool, etc.) |
| `anim.char.interact.eat` | 1 | Eat food |
| `anim.char.interact.drink` | 1 | Drink from container |
| `anim.char.interact.sit_chair` | 1 | Sit down on a chair |
| `anim.char.interact.read_book` | 1 | Read a book |
| `anim.char.interact.type_computer` | 1 | Type on a keyboard/console |
| `anim.char.interact.drive_vehicle` | 1 | Drive a vehicle (steering + pedals) |
| `anim.char.interact.sail_boat` | 1 | Sail a boat (wheel + sail) |
| `anim.char.interact.fly_plane` | 1 | Fly a plane (yoke + instruments) |

### Duration Variant Naming Convention

Each interaction has three variants:
- `anim.char.interact.<action>.quick` — quick execution (shorter, snappier)
- `anim.char.interact.<action>.normal` — normal execution (default)
- `anim.char.interact.<action>.long` — long execution (full, deliberate)

## Animation Details

### anim.char.interact.open_door

| Property | Value |
|----------|-------|
| Start Frame | 0 |
| End Frame | 24 |
| Loop Frames | N/A (one-shot) |
| Duration (quick) | 0.5 s (12 frames) |
| Duration (normal) | 1.0 s (24 frames) |
| Duration (long) | 1.5 s (36 frames) |
| Blend Time In | 0.1 s |
| Blend Time Out | 0.2 s |
| Movement State | interact — interact with door prop |
| Bone Overrides | quick: arm reaches frames 2–4, pulls frames 5–10, releases frame 11. Normal: full reach (0–4), pull open (5–18), door opens (19–24). Long: approach (0–6), open slowly (7–30), step through (31–36) |
| Palette | kit palette |
| Output | `anim.char.interact.open_door.quick.glb`, `.normal.glb`, `.long.glb` |

**Blender tool calls** (for each duration variant):
1. `blender_execute_blender_code` — set keyframes for the arm/hand interaction bones (right arm reach, hand open/close).
2. `blender_rig_animate` — action name `interact_open_door_quick`, `_normal`, or `_long`.
3. `blender_review` — interaction arc, palette, poly.
4. `blender_execute_blender_code` — export GLB with animation.

### anim.char.interact.pick_up

| Property | Value |
|----------|-------|
| Start Frame | 0 |
| End Frame | 24 |
| Loop Frames | N/A (one-shot) |
| Duration (quick) | 0.5 s (12 frames) |
| Duration (normal) | 1.0 s (24 frames) |
| Duration (long) | 1.5 s (36 frames) |
| Blend Time In | 0.1 s |
| Blend Time Out | 0.15 s |
| Movement State | interact — pick up item from ground level |
| Bone Overrides | quick: crouch 2–4, grab 5–8, stand 9–11. Normal: crouch 0–6, reach down 7–14, grip item 15–18, stand 19–24. Long: walk to item 0–8, crouch 9–14, reach 15–22, inspect item 23–30, stand 31–36 |
| Palette | kit palette |
| Output | `anim.char.interact.pick_up.{quick,normal,long}.glb` |

**Blender tool calls**: 1 per variant — same pattern as open_door.

### anim.char.interact.drop

| Property | Value |
|----------|-------|
| Start Frame | 0 |
| End Frame | 20 |
| Loop Frames | N/A (one-shot) |
| Duration (quick) | 0.4 s (10 frames) |
| Duration (normal) | 0.83 s (20 frames) |
| Duration (long) | 1.25 s (30 frames) |
| Blend Time In | 0.05 s |
| Blend Time Out | 0.15 s |
| Movement State | interact — release item to ground |
| Bone Overrides | quick: hand open at frame 2, item drops. Normal: crouch 0–6, open hand 7–12, stand 13–20. Long: crouch 0–10, open hand 11–18, look at item 19–24, stand 25–30 |
| Palette | kit palette |
| Output | `anim.char.interact.drop.{quick,normal,long}.glb` |

### anim.char.interact.use_item

| Property | Value |
|----------|-------|
| Start Frame | 0 |
| End Frame | 24 |
| Loop Frames | N/A (one-shot) |
| Duration (quick) | 0.5 s (12 frames) |
| Duration (normal) | 1.0 s (24 frames) |
| Duration (long) | 1.5 s (36 frames) |
| Blend Time In | 0.1 s |
| Blend Time Out | 0.15 s |
| Movement State | interact — use held item (bandage, tool, radio) |
| Bone Overrides | quick: bring to face/chest 2–4, use 5–9, lower 10–11. Normal: bring to use position 0–6, use action 7–18, lower 19–24. Long: examine item 0–10, use carefully 11–28, store 29–36 |
| Palette | kit palette |
| Output | `anim.char.interact.use_item.{quick,normal,long}.glb` |

### anim.char.interact.eat

| Property | Value |
|----------|-------|
| Start Frame | 0 |
| End Frame | 24 |
| Loop Frames | N/A (one-shot, loops if eating continues) |
| Duration (quick) | 0.5 s (12 frames) — one bite |
| Duration (normal) | 1.0 s (24 frames) — one bite + chew |
| Duration (long) | 1.5 s (36 frames) — full eating sequence |
| Blend Time In | 0.1 s |
| Blend Time Out | 0.2 s |
| Movement State | interact — eating food |
| Bone Overrides | quick: hand to mouth frame 3, bite frame 5, lower 8–11, chew 12. Normal: hand to mouth 0–6, bite 7–9, chew 10–18, lower 19–24. Long: pick up food 0–8, bring to mouth 9–14, bite 15–17, chew 18–28, lower 29–36 |
| Palette | kit palette |
| Output | `anim.char.interact.eat.{quick,normal,long}.glb` |

### anim.char.interact.drink

| Property | Value |
|----------|-------|
| Start Frame | 0 |
| End Frame | 24 |
| Loop Frames | N/A (one-shot) |
| Duration (quick) | 0.4 s (10 frames) — quick sip |
| Duration (normal) | 0.83 s (20 frames) — standard drink |
| Duration (long) | 1.5 s (36 frames) — full drink |
| Blend Time In | 0.1 s |
| Blend Time Out | 0.15 s |
| Movement State | interact — drinking from container |
| Bone Overrides | quick: hand to mouth 2–4, tilt 5–8, lower 9. Normal: hand to mouth 0–6, drink 7–14, lower 15–20. Long: pick up 0–8, bring to mouth 9–16, drink 17–28, lower + wipe mouth 29–36 |
| Palette | kit palette |
| Output | `anim.char.interact.drink.{quick,normal,long}.glb` |

### anim.char.interact.sit_chair

| Property | Value |
|----------|-------|
| Start Frame | 0 |
| End Frame | 16 |
| Loop Frames | 0–16 (idle loop while seated) |
| Duration (quick) | 0.5 s (12 frames) — fast sit |
| Duration (normal) | 0.67 s (16 frames) — normal sit |
| Duration (long) | 1.0 s (24 frames) — slow sit + settle |
| Blend Time In | 0.15 s |
| Blend Time Out | 0.3 s |
| Movement State | interact — sit down on chair (transitions to `sit` posture) |
| Bone Overrides | quick: bend knees frame 2, lower 3–5, settle 6–11. Normal: approach 0–4, bend 5–10, lower 11–14, settle 15–16. Long: approach 0–6, bend 7–12, lower 13–18, adjust posture 19–24 |
| Palette | kit palette |
| Output | `anim.char.interact.sit_chair.{quick,normal,long}.glb` |

### anim.char.interact.read_book

| Property | Value |
|----------|-------|
| Start Frame | 0 |
| End Frame | 24 |
| Loop Frames | 0–24 (idle loop while reading) |
| Duration (quick) | 0.5 s (12 frames) — glance at book |
| Duration (normal) | 1.0 s (24 frames) — read with page turn |
| Duration (long) | 1.5 s (36 frames) — read, take notes |
| Blend Time In | 0.15 s |
| Blend Time Out | 0.2 s |
| Movement State | interact — read book (seated or standing) |
| Bone Overrides | quick: bring book to eye level 2–5, glance 6–9, lower 10–11. Normal: bring book 0–8, hold at reading distance 9–20, turn page 21–24. Long: bring book 0–10, read 11–22, turn page 23–28, look up/ponder 29–36 |
| Palette | kit palette |
| Output | `anim.char.interact.read_book.{quick,normal,long}.glb` |

### anim.char.interact.type_computer

| Property | Value |
|----------|-------|
| Start Frame | 0 |
| End Frame | 24 |
| Loop Frames | 0–24 (idle loop while typing) |
| Duration (quick) | 0.33 s (8 frames) — quick keystroke |
| Duration (normal) | 1.0 s (24 frames) — typing sequence |
| Duration (long) | 1.5 s (36 frames) — extended input |
| Blend Time In | 0.1 s |
| Blend Time Out | 0.2 s |
| Movement State | interact — type on keyboard/console |
| Bone Overrides | quick: hands on keys frame 2, type frames 3–6, hold 7. Normal: hands on keys 0–4, type sequence 5–20, pause 21–24. Long: approach console 0–6, hands on keys 7–12, type 13–28, glance at screen 29–36 |
| Palette | kit palette |
| Output | `anim.char.interact.type_computer.{quick,normal,long}.glb` |

### anim.char.interact.drive_vehicle

| Property | Value |
|----------|-------|
| Start Frame | 0 |
| End Frame | 24 |
| Loop Frames | 0–24 (idle loop while driving) |
| Duration (quick) | 0.33 s (8 frames) — quick glance at mirrors |
| Duration (normal) | 1.0 s (24 frames) — steady driving |
| Duration (long) | 1.5 s (36 frames) — driving with full inputs |
| Blend Time In | 0.1 s |
| Blend Time Out | 0.2 s |
| Movement State | interact — drive vehicle (steering wheel + pedals, seated) |
| Bone Overrides | quick: hands on wheel 2–4, glance mirrors 5–7. Normal: hands on wheel 0–4, steer sequence 5–20, adjust 21–24. Long: get in vehicle 0–8, seatbelt 9–14, hands on controls 15–20, drive 21–30, check gauges 31–36 |
| Palette | kit palette |
| Output | `anim.char.interact.drive_vehicle.{quick,normal,long}.glb` |

### anim.char.interact.sail_boat

| Property | Value |
|----------|-------|
| Start Frame | 0 |
| End Frame | 24 |
| Loop Frames | 0–24 (idle loop while sailing) |
| Duration (quick) | 0.5 s (12 frames) — quick wheel turn |
| Duration (normal) | 1.0 s (24 frames) — steady sailing |
| Duration (long) | 1.5 s (36 frames) — full sail management |
| Blend Time In | 0.1 s |
| Blend Time Out | 0.2 s |
| Movement State | interact — sail boat (wheel + sail handling, seated/standing) |
| Bone Overrides | quick: hands on wheel 2–4, turn 5–10, release 11. Normal: hands on wheel 0–6, turn 7–18, check sails 19–24. Long: check instruments 0–8, turn wheel 9–16, adjust sail 17–28, check course 29–36 |
| Palette | kit palette |
| Output | `anim.char.interact.sail_boat.{quick,normal,long}.glb` |

### anim.char.interact.fly_plane

| Property | Value |
|----------|-------|
| Start Frame | 0 |
| End Frame | 24 |
| Loop Frames | 0–24 (idle loop while flying) |
| Duration (quick) | 0.5 s (12 frames) — quick yoke adjustment |
| Duration (normal) | 1.0 s (24 frames) — steady flight |
| Duration (long) | 1.5 s (36 frames) — full flight ops |
| Blend Time In | 0.1 s |
| Blend Time Out | 0.2 s |
| Movement State | interact — fly plane (yoke + instrument panel, seated) |
| Bone Overrides | quick: hands on yoke 2–4, adjust 5–10, return 11. Normal: hands on yoke 0–6, fly 7–20, glance instruments 21–24. Long: pre-flight check 0–10, hands on yoke 11–16, fly 17–28, check instruments 29–36 |
| Palette | kit palette |
| Output | `anim.char.interact.fly_plane.{quick,normal,long}.glb` |

## Requirements

- **FR-001**: All interaction animations use the kit palette colors. Rows: `GAME-ASSET-ANIM-INTERACT-R001`, `GAME-ASSET-ANIM-INTERACT-R002`.
- **FR-002**: Each interaction has exactly three duration variants: quick, normal, and long. Rows: `GAME-ASSET-ANIM-INTERACT-R003`, `GAME-ASSET-ANIM-INTERACT-R004`.
- **FR-003**: Looping interaction animations (sit, read, type, drive, sail, fly) have matching start/end poses. Rows: `GAME-ASSET-ANIM-INTERACT-R005`, `GAME-ASSET-ANIM-INTERACT-R006`.
- **FR-004**: One-shot interactions (open_door, pick_up, drop, use_item, eat, drink) play to completion. Rows: `GAME-ASSET-ANIM-INTERACT-R007`, `GAME-ASSET-ANIM-INTERACT-R008`.
- **FR-005**: All animations export as GLB with embedded animation data. Rows: `GAME-ASSET-ANIM-INTERACT-R009`, `GAME-ASSET-ANIM-INTERACT-R010`.

## Asset inventory

| # | Asset ID | Action | Duration | Frames | Output |
|---|----------|--------|----------|--------|--------|
| 1 | `anim.char.interact.open_door.quick` | open_door | quick | 12 | `anim.char.interact.open_door.quick.glb` |
| 2 | `anim.char.interact.open_door.normal` | open_door | normal | 24 | `anim.char.interact.open_door.normal.glb` |
| 3 | `anim.char.interact.open_door.long` | open_door | long | 36 | `anim.char.interact.open_door.long.glb` |
| 4 | `anim.char.interact.pick_up.quick` | pick_up | quick | 12 | `anim.char.interact.pick_up.quick.glb` |
| 5 | `anim.char.interact.pick_up.normal` | pick_up | normal | 24 | `anim.char.interact.pick_up.normal.glb` |
| 6 | `anim.char.interact.pick_up.long` | pick_up | long | 36 | `anim.char.interact.pick_up.long.glb` |
| 7 | `anim.char.interact.drop.quick` | drop | quick | 10 | `anim.char.interact.drop.quick.glb` |
| 8 | `anim.char.interact.drop.normal` | drop | normal | 20 | `anim.char.interact.drop.normal.glb` |
| 9 | `anim.char.interact.drop.long` | drop | long | 30 | `anim.char.interact.drop.long.glb` |
| 10 | `anim.char.interact.use_item.quick` | use_item | quick | 12 | `anim.char.interact.use_item.quick.glb` |
| 11 | `anim.char.interact.use_item.normal` | use_item | normal | 24 | `anim.char.interact.use_item.normal.glb` |
| 12 | `anim.char.interact.use_item.long` | use_item | long | 36 | `anim.char.interact.use_item.long.glb` |
| 13 | `anim.char.interact.eat.quick` | eat | quick | 12 | `anim.char.interact.eat.quick.glb` |
| 14 | `anim.char.interact.eat.normal` | eat | normal | 24 | `anim.char.interact.eat.normal.glb` |
| 15 | `anim.char.interact.eat.long` | eat | long | 36 | `anim.char.interact.eat.long.glb` |
| 16 | `anim.char.interact.drink.quick` | drink | quick | 10 | `anim.char.interact.drink.quick.glb` |
| 17 | `anim.char.interact.drink.normal` | drink | normal | 20 | `anim.char.interact.drink.normal.glb` |
| 18 | `anim.char.interact.drink.long` | drink | long | 36 | `anim.char.interact.drink.long.glb` |
| 19 | `anim.char.interact.sit_chair.quick` | sit_chair | quick | 12 | `anim.char.interact.sit_chair.quick.glb` |
| 20 | `anim.char.interact.sit_chair.normal` | sit_chair | normal | 16 | `anim.char.interact.sit_chair.normal.glb` |
| 21 | `anim.char.interact.sit_chair.long` | sit_chair | long | 24 | `anim.char.interact.sit_chair.long.glb` |
| 22 | `anim.char.interact.read_book.quick` | read_book | quick | 12 | `anim.char.interact.read_book.quick.glb` |
| 23 | `anim.char.interact.read_book.normal` | read_book | normal | 24 | `anim.char.interact.read_book.normal.glb` |
| 24 | `anim.char.interact.read_book.long` | read_book | long | 36 | `anim.char.interact.read_book.long.glb` |
| 25 | `anim.char.interact.type_computer.quick` | type_computer | quick | 8 | `anim.char.interact.type_computer.quick.glb` |
| 26 | `anim.char.interact.type_computer.normal` | type_computer | normal | 24 | `anim.char.interact.type_computer.normal.glb` |
| 27 | `anim.char.interact.type_computer.long` | type_computer | long | 36 | `anim.char.interact.type_computer.long.glb` |
| 28 | `anim.char.interact.drive_vehicle.quick` | drive_vehicle | quick | 8 | `anim.char.interact.drive_vehicle.quick.glb` |
| 29 | `anim.char.interact.drive_vehicle.normal` | drive_vehicle | normal | 24 | `anim.char.interact.drive_vehicle.normal.glb` |
| 30 | `anim.char.interact.drive_vehicle.long` | drive_vehicle | long | 36 | `anim.char.interact.drive_vehicle.long.glb` |
| 31 | `anim.char.interact.sail_boat.quick` | sail_boat | quick | 12 | `anim.char.interact.sail_boat.quick.glb` |
| 32 | `anim.char.interact.sail_boat.normal` | sail_boat | normal | 24 | `anim.char.interact.sail_boat.normal.glb` |
| 33 | `anim.char.interact.sail_boat.long` | sail_boat | long | 36 | `anim.char.interact.sail_boat.long.glb` |
| 34 | `anim.char.interact.fly_plane.quick` | fly_plane | quick | 12 | `anim.char.interact.fly_plane.quick.glb` |
| 35 | `anim.char.interact.fly_plane.normal` | fly_plane | normal | 24 | `anim.char.interact.fly_plane.normal.glb` |
| 36 | `anim.char.interact.fly_plane.long` | fly_plane | long | 36 | `anim.char.interact.fly_plane.long.glb` |
