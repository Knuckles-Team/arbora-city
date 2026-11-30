# UI-ANIMATIONS-NOTIFICATION — Notification animation system

Owner: arbora-city.
Cross-repo IDs: `GAME-ASSET-HUD-R001` (HUD assets), `GAME-UI-HUD-R014` (killfeed).
Public provenance: this specification.

## Outcome

Define the notification animation system for Arbora City. Notifications provide feedback on game events through timed, animated overlays. Each notification has a priority level, timing profile, and visual style appropriate to its urgency.

## Priority Levels

| Priority | Level | Visual Style | Audio | Stacking |
|----------|-------|--------------|-------|----------|
| P0 | **Critical** | Full-width banner, red border, pulse | Loud, persistent | Never stacks |
| P1 | **Alert** | Top banner, amber border, shake | Sharp alert sound | Stacks as counter |
| P2 | **Warning** | Toast, yellow border | Medium tone | Stacks as counter |
| P3 | **Info** | Toast, blue border | Soft click | Stacks as counter |
| P4 | **Achievement** | Centered banner, gold glow, confetti | Fanfare | Never stacks |

## Toast Notification

| Property | Value |
|----------|-------|
| `id` | `notification.toast` |
| `type` | slide-in toast |
| `position` | top-right corner |
| `priority` | P2–P3 |

### Slide-In

| Property | Value |
|----------|-------|
| `duration` | `0.3` |
| `easing` | `ease-out` |
| `repeat` | `false` |
| `intensity` | `{ translateX: 300 → 0, opacity: 0 → 1 }` |

Toast slides in from the right edge of the screen.

### Hold

| Property | Value |
|----------|-------|
| `duration` | `3.0` |
| `easing` | `linear` |
| `repeat` | `false` |
| `intensity` | `{ opacity: 1.0, position: fixed }` |

Toast remains visible for 3 seconds.

### Slide-Out

| Property | Value |
|----------|-------|
| `duration` | `0.3` |
| `easing` | `ease-in` |
| `repeat` | `false` |
| `intensity` | `{ translateX: 300 → 0 (reverse), opacity: 1 → 0 }` |

Toast slides back off-screen to the right.

### Multiple Toast Stack

| Property | Value |
|----------|-------|
| `duration` | `0.2` |
| `easing` | `cubic-bezier(0.34, 1.56, 0.64, 1)` |
| `repeat` | `false` |
| `intensity` | `{ translateY: previousToast * -40, scale: 1.0 → 0.98 → 1.0 }` |

Each new toast pushes existing toasts upward with a bounce.

## Alert

| Property | Value |
|----------|-------|
| `id` | `notification.alert` |
| `type` | screen-edge flash + icon |
| `position` | top edge, centered |
| `priority` | P1 |

### Screen-Edge Flash

| Property | Value |
|----------|-------|
| `duration` | `0.5` |
| `easing` | `ease-out` |
| `repeat` | `false` |
| `intensity` | `{ borderBottomWidth: 0 → 4 → 0, borderBottomColor: amberFlash }` |

A thick amber line flashes along the top screen edge.

### Sound Trigger

| Property | Value |
|----------|-------|
| `trigger` | simultaneous with flash onset |
| `duration` | `0.3` |
| `type` | alert chirp |

### Icon Pulse

| Property | Value |
|----------|-------|
| `duration` | `0.5` |
| `easing` | `ease-out` |
| `repeat` | `true` |
| `intensity` | `{ scale: 1.0 → 1.2 → 1.0, cycle: 0.5 }` |

Alert icon pulses next to the edge flash.

## Achievement

| Property | Value |
|----------|-------|
| `id` | `notification.achievement` |
| `type` | full banner |
| `position` | center screen (upper third) |
| `priority` | P4 |

### Banner Slide-Down

| Property | Value |
|----------|-------|
| `duration` | `0.3` |
| `easing` | `ease-out` |
| `repeat` | `false` |
| `intensity` | `{ translateY: -100 → 0, opacity: 0 → 1 }` |

Gold-themed achievement banner slides down from above.

### Badge Glow

| Property | Value |
|----------|-------|
| `duration` | `1.0` |
| `easing` | `ease-in-out` |
| `repeat` | `true` |
| `intensity` | `{ glowRadius: 4 → 8 → 4, glowColor: gold, cycle: 1.0 }` |

Achievement icon and badge glow continuously.

### Sound Trigger

| Property | Value |
|----------|-------|
| `trigger` | simultaneous with banner reach position |
| `duration` | `0.8` |
| `type` | achievement fanfare |

### Banner Fade (Exit)

| Property | Value |
|----------|-------|
| `duration` | `0.5` |
| `easing` | `ease-in` |
| `repeat` | `false` |
| `intensity` | `{ opacity: 1 → 0, translateY: 0 → -20 }` |

Banner fades out upward after the hold period.

## Mission Update

| Property | Value |
|----------|-------|
| `id` | `notification.mission` |
| `type` | left-panel slide-in |
| `position` | left edge |
| `priority` | P2 |

### Left-Panel Slide-In

| Property | Value |
|----------|-------|
| `duration` | `0.3` |
| `easing` | `ease-out` |
| `repeat` | `false` |
| `intensity` | `{ translateX: -250 → 0, opacity: 0 → 1 }` |

Mission update panel slides in from the left edge.

### Objective Text Fade

| Property | Value |
|----------|-------|
| `duration` | `0.2` |
| `easing` | `ease-in-out` |
| `repeat` | `false` |
| `intensity` | `{ opacity: 0 → 1 }` |

Mission objective text fades in after the panel appears.

### Arrow Pulse

| Property | Value |
|----------|-------|
| `duration` | `0.5` |
| `easing` | `ease-out` |
| `repeat` | `true` |
| `intensity` | `{ scale: 1.0 → 1.15, opacity: 1.0 → 0.6, cycle: 0.5 }` |

Direction arrow beside the mission panel pulses continuously.

### Hold

| Property | Value |
|----------|-------|
| `duration` | `5.0` |
| `easing` | `linear` |
| `repeat` | `false` |
| `intensity` | `{ opacity: 1.0 }` |

Mission update stays on screen for 5 seconds.

### Slide-Out

| Property | Value |
|----------|-------|
| `duration` | `0.3` |
| `easing` | `ease-in` |
| `repeat` | `false` |
| `intensity` | `{ translateX: -250 → 0 (reverse), opacity: 1 → 0 }` |

Panel slides back off-screen to the left.

## New Item

| Property | Value |
|----------|-------|
| `id` | `notification.new-item` |
| `type` | item pop-up |
| `position` | center-right |
| `priority` | P3 |

### Item Icon Pop-Up

| Property | Value |
|----------|-------|
| `duration` | `0.2` |
| `easing` | `cubic-bezier(0.34, 1.56, 0.64, 1)` |
| `repeat` | `false` |
| `intensity` | `{ scale: 0 → 1.0, translateY: 30 → 0 }` |

Item icon pops into view with a slight bounce.

### Rarity Glow

| Property | Value |
|----------|-------|
| `duration` | `0.5` |
| `easing` | `ease-in-out` |
| `repeat` | `true` |
| `intensity` | `{ glowColor: rarityColor, glowIntensity: 0.3 → 0.6, cycle: 0.5 }` |

Item border glows in its rarity color (common = gray, uncommon = green, rare = blue, epic = purple, legendary = orange).

### Sound Trigger

| Property | Value |
|----------|-------|
| `trigger` | simultaneous with icon pop |
| `duration` | `0.4` |
| `type` | item reveal (rarity-scaled) |

### Hold

| Property | Value |
|----------|-------|
| `duration` | `3.0` |
| `easing` | `linear` |
| `repeat` | `false` |
| `intensity` | `{ opacity: 1.0 }` |

Item notification remains visible for 3 seconds.

### Fade Out

| Property | Value |
|----------|-------|
| `duration` | `0.3` |
| `easing` | `ease-in` |
| `repeat` | `false` |
| `intensity` | `{ opacity: 1 → 0 }` |

Item fades out.

## Low Health

| Property | Value |
|----------|-------|
| `id` | `notification.low-health` |
| `type` | warning icon + screen edge |
| `position` | bottom-center icon, screen edge overlay |
| `priority` | P1 |

### Warning Icon Pulse

| Property | Value |
|----------|-------|
| `duration` | `1.0` |
| `easing` | `ease-out` |
| `repeat` | `true` |
| `intensity` | `{ scale: 1.0 → 1.15, opacity: 1.0 → 0.7, cycle: 1.0, colorShift: redWarning }` |

Red health warning icon pulses continuously at the bottom center.

### Audio Trigger

| Property | Value |
|----------|-------|
| `trigger` | on health threshold crossing and on each pulse |
| `duration` | `0.3` |
| `type` | heartbeat monitor (accelerates as health decreases) |

### Screen Edge Flash

| Property | Value |
|----------|-------|
| `duration` | `0.2` |
| `easing` | `ease-out` |
| `repeat` | `true` |
| `intensity` | `{ edgeWidth: 0 → 8 → 0, edgeColor: redFlash, cycle: 0.3 }` |

Red flash along all screen edges, cycling while health is low.

## Low Ammo

| Property | Value |
|----------|-------|
| `id` | `notification.low-ammo` |
| `type` | warning text |
| `position` | bottom-left (near ammo counter) |
| `priority` | P2 |

### Warning Text Flash

| Property | Value |
|----------|-------|
| `duration` | `0.5` |
| `easing` | `ease-out` |
| `repeat` | `true` |
| `intensity` | `{ opacity: 1.0 → 0.3 → 1.0, text: "LOW AMMO", color: red, cycle: 0.5 }` |

"LOW AMMO" text flashes near the ammo counter.

### Audio Trigger

| Property | Value |
|----------|-------|
| `trigger` | on ammo threshold crossing |
| `duration` | `0.3` |
| `type` | low warning tone |

### Color Change

| Property | Value |
|----------|-------|
| `duration` | `0.2` |
| `easing` | `linear` |
| `repeat` | `true` |
| `intensity` | `{ colorShift: normalAmmoColor → redAmmoColor, cycle: 0.5 }` |

Ammo counter text itself shifts to red and cycles.

## Objective Reached

| Property | Value |
|----------|-------|
| `id` | `notification.objective-reached` |
| `type` | checkmark + panel |
| `position` | top-left |
| `priority` | P1 |

### Checkmark Animation

| Property | Value |
|----------|-------|
| `duration` | `0.3` |
| `easing` | `cubic-bezier(0.34, 1.56, 0.64, 1)` |
| `repeat` | `false` |
| `intensity` | `{ pathDraw: 0 → 1, scale: 0 → 1.2 → 1.0 }` |

A green checkmark draws itself with a satisfying pop.

### Audio Trigger

| Property | Value |
|----------|-------|
| `trigger` | simultaneous with checkmark completion |
| `duration` | `0.5` |
| `type` | success chime |

### Text Fade

| Property | Value |
|----------|-------|
| `duration` | `0.5` |
| `easing` | `ease-in-out` |
| `repeat` | `false` |
| `intensity` | `{ opacity: 1 → 0, translateX: 0 → -20 }` |

Objective completion text fades and slides out.

### Hold

| Property | Value |
|----------|-------|
| `duration` | `3.0` |
| `easing` | `linear` |
| `repeat` | `false` |
| `intensity` | `{ opacity: 1.0 }` |

Objective panel stays visible for 3 seconds.

## Location Discovered

| Property | Value |
|----------|-------|
| `id` | `notification.location` |
| `type` | pin drop + name |
| `position` | center screen (upper third) |
| `priority` | P3 |

### Pin Drop Animation

| Property | Value |
|----------|-------|
| `duration` | `0.3` |
| `easing` | `cubic-bezier(0.34, 1.56, 0.64, 1)` |
| `repeat` | `false` |
| `intensity` | `{ translateY: -60 → 0, scale: 0.5 → 1.2 → 1.0 }` |

Map pin drops onto the screen with a bounce effect.

### Name Fade-In

| Property | Value |
|----------|-------|
| `duration` | `0.2` |
| `easing` | `ease-in-out` |
| `repeat` | `false` |
| `intensity` | `{ opacity: 0 → 1 }` |

Location name fades in below the pin.

### Audio Trigger

| Property | Value |
|----------|-------|
| `trigger` | simultaneous with pin completion |
| `duration` | `0.4` |
| `type` | discovery chime |

### Hold

| Property | Value |
|----------|-------|
| `duration` | `4.0` |
| `easing` | `linear` |
| `repeat` | `false` |
| `intensity` | `{ opacity: 1.0 }` |

Location notification stays visible for 4 seconds.

### Fade Out

| Property | Value |
|----------|-------|
| `duration` | `0.3` |
| `easing` | `ease-in` |
| `repeat` | `false` |
| `intensity` | `{ opacity: 1 → 0, translateY: 0 → 20 }` |

Pin and name fade out and slide down.

## Notification Priority Summary

| Priority | Level | Duration | Stackable | Audio | Examples |
|----------|-------|----------|-----------|-------|----------|
| P0 | Critical | Persistent | No | Loud, persistent | Player down, mission fail |
| P1 | Alert | 3–5 s | No (count) | Sharp | Low health, objective reached |
| P2 | Warning | 2–3 s | Yes (count) | Medium | Low ammo, mission update |
| P3 | Info | 3–4 s | Yes (count) | Soft | New item, location discovered |
| P4 | Achievement | 4–5 s | No | Fanfare | Achievement unlock |

## Notification Z-Order

```
P0 Critical  (highest)
P1 Alert
P2 Warning
P3 Info
P4 Achievement
P0 Critical  (lowest)
```

Higher-priority notifications layer on top. When a P0 notification is active, all lower-priority notifications are queued and displayed after the critical clears.

## Requirements

- **FR-001**: All notifications have a priority level (P0–P4) determining their visual style, stacking behaviour, and z-order. Rows: `GAME-UI-NOTIFY-R001`, `GAME-UI-NOTIFY-R002`, `GAME-UI-NOTIFY-R003`.
- **FR-002**: Toast notifications slide in (0.3 s), hold (3 s), and slide out (0.3 s). Rows: `GAME-UI-NOTIFY-R004`.
- **FR-003**: Alert notifications include screen-edge flash (0.5 s), sound trigger, and icon pulse (0.5 s). Rows: `GAME-UI-NOTIFY-R005`.
- **FR-004**: Achievement notifications use a banner slide-down (0.3 s), continuous badge glow (1 s), and fanfare sound. Rows: `GAME-UI-NOTIFY-R006`, `GAME-UI-NOTIFY-R007`.
- **FR-005**: Low health warning pulses continuously (1 s) with screen-edge flash and heartbeat audio. Rows: `GAME-UI-NOTIFY-R008`, `GAME-UI-NOTIFY-R009`, `GAME-UI-NOTIFY-R010`.
- **FR-006**: Low ammo warning flashes text (0.5 s) and changes ammo counter color to red. Rows: `GAME-UI-NOTIFY-R011`, `GAME-UI-NOTIFY-R012`, `GAME-UI-NOTIFY-R013`.
- **FR-007**: Objective reached uses a checkmark draw animation (0.3 s), success sound, and text fade (0.5 s). Rows: `GAME-UI-NOTIFY-R014`, `GAME-UI-NOTIFY-R015`, `GAME-UI-NOTIFY-R016`.
- **FR-008**: Location discovered shows a pin drop (0.3 s), name fade (0.2 s), and discovery sound. Rows: `GAME-UI-NOTIFY-R017`, `GAME-UI-NOTIFY-R018`, `GAME-UI-NOTIFY-R019`.
