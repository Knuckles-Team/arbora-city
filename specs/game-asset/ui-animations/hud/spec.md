# UI-ANIMATIONS-HUD — HUD animation system

Owner: arbora-city.
Cross-repo IDs: `GAME-ASSET-HUD-R001` (HUD assets), `GAME-ASSET-VFX-R001` (visual effects base).
Public provenance: this specification.

## Outcome

Define the HUD animation system for Arbora City. All HUD elements use timed transitions with configurable duration, easing, and repeat properties. Animations respond to game state so that feedback is immediate and informative.

## Animation Properties

Every HUD animation must declare the following properties:

| Property | Type | Description |
|----------|------|-------------|
| `duration` | `number` | Animation length in seconds |
| `easing` | `string` | CSS/Engine easing function (e.g. `ease-out`, `ease-in-out`, `linear`, `cubic-bezier(...)`) |
| `repeat` | `boolean \| number` | `false` for once, `true` for infinite, or a count |
| `delay` | `number` | Optional pre-delay in seconds |
| `intensity` | `object` | State-driven multiplier affecting visual strength |

### Default Easing Reference

| Easing | Use Case |
|--------|----------|
| `ease-out` | Entry, impact, reveal |
| `ease-in` | Exit, fade-out, decay |
| `ease-in-out` | Smooth transitions, rotation |
| `linear` | Continuous motion, steady drains |
| `cubic-bezier(0.34, 1.56, 0.64, 1)` | Snap, bounce, elastic pop |
| `cubic-bezier(0.25, 0.1, 0.25, 1)` | Standard UI motion |

## Health Bar

| Property | Value |
|----------|-------|
| `id` | `hud.health.bar` |
| `state` | `stable`, `damaged`, `critical` |

### Animate On Damage — pulse (state: `damaged`)

| Property | Value |
|----------|-------|
| `duration` | `0.5` |
| `easing` | `ease-out` |
| `repeat` | `3` |
| `intensity` | `{ scale: 1.05, colorShift: redOverlay(0.4) }` |

On receiving damage the health bar scales to 1.05× and tints red with 0.4 opacity, repeating 3 pulses over 0.5 s.

### Animate on Stability — fade (state: `stable`)

| Property | Value |
|----------|-------|
| `duration` | `1.0` |
| `easing` | `ease-in-out` |
| `repeat` | `false` |
| `intensity` | `{ colorShift: redOverlay(0 → 0) }` |

After damage the red overlay fades back to the bar's normal colour over 1 s.

### Animate on Low HP — glow (state: `critical`)

| Property | Value |
|----------|-------|
| `duration` | `continuous` |
| `easing` | `linear` (pulse cycle) |
| `repeat` | `true` |
| `intensity` | `{ glowIntensity: 0.3 → 0.6 cycle, cycleLength: 0.8 }` |

When HP falls below 25 % the bar pulses a continuous glow with intensity cycling between 0.3 and 0.6 every 0.8 s.

### Health Bar States

| State | Trigger | Transition |
|-------|---------|------------|
| `stable` | HP above 25 %, no damage taken | fade to normal colour |
| `damaged` | Damage event received | pulse + red tint |
| `critical` | HP below 25 % | continuous glow |

## Stamina Bar

| Property | `id` | `hud.stamina.bar` |
|----------|------|--------------------|

### Drain on Sprint

| Property | Value |
|----------|-------|
| `duration` | `0.2` |
| `easing` | `ease-in` |
| `repeat` | `false` |
| `intensity` | `{ drainRate: proportionalToSprintSpeed }` |

Bar width decreases smoothly as the player sprints. Duration 0.2 s for each incremental visual update.

### Regen on Walk

| Property | Value |
|----------|-------|
| `duration` | `0.5` |
| `easing` | `ease-out` |
| `repeat` | `false` |
| `intensity` | `{ regenRate: walkRegenMultiplier }` |

Bar width increases at the walk regeneration rate.

### Regen on Idle

| Property | Value |
|----------|-------|
| `duration` | `0.3` |
| `easing` | `ease-out` |
| `repeat` | `false` |
| `intensity` | `{ regenRate: idleRegenMultiplier }` |

Idle regenerates faster than walking — 0.3 s per visual step vs 0.5 s.

## Ammo Counter

| Property | `id` | `hud.ammo.counter` |
|----------|------|---------------------|

### Fire — change

| Property | Value |
|----------|-------|
| `duration` | `0.05` |
| `easing` | `linear` |
| `repeat` | `false` |
| `intensity` | `{ textScale: 1.1 }` |

Each shot fires a quick 50 ms scale bounce.

### Reload — start

| Property | Value |
|----------|-------|
| `duration` | `0.3` |
| `easing` | `ease-in-out` |
| `repeat` | `false` |
| `intensity` | `{ progress: 0 → reloadProgress, colorShift: orangeWarning }` |

Counter animates a progress indicator and tints orange while reloading.

### Reload — complete

| Property | Value |
|----------|-------|
| `duration` | `0.8` |
| `easing` | `ease-out` |
| `repeat` | `false` |
| `intensity` | `{ textScale: 1.0, colorShift: normal }` |

Full bar fills with a satisfying ease-out pop.

### Empty — flash

| Property | Value |
|----------|-------|
| `duration` | `0.2` |
| `easing` | `ease-out` |
| `repeat` | `3` |
| `intensity` | `{ colorShift: redBlink, textScale: 1.15 }` |

When ammo hits zero the counter flashes red 3 times.

## Crosshair

| Property | `id` | `hud.crosshair` |
|----------|------|------------------|

### Expand on Movement

| Property | Value |
|----------|-------|
| `duration` | `0.1` |
| `easing` | `ease-out` |
| `repeat` | `false` |
| `intensity` | `{ expansionFactor: playerVelocity }` |

Crosshair expands proportionally to movement speed.

### Contract on Aim-Steady

| Property | Value |
|----------|-------|
| `duration` | `0.3` |
| `easing` | `ease-in-out` |
| `repeat` | `false` |
| `intensity` | `{ contractionFactor: aimSteadiness }` |

When aiming and the crosshair is still it contracts to a compact dot.

### Change Color on Enemy Range

| Property | Value |
|----------|-------|
| `duration` | `0.1` |
| `easing` | `linear` |
| `repeat` | `false` |
| `intensity` | `{ colorShift: rangeColor(enemyDistance) }` |

Colours shift from white (far) → yellow (mid) → red (close).

### Flash on Hit

| Property | Value |
|----------|-------|
| `duration` | `0.05` |
| `easing` | `ease-out` |
| `repeat` | `false` |
| `intensity` | `{ scale: 2.0, colorShift: whiteFlash }` |

Brief explosion of the crosshair on a successful hit.

## Minimap

| Property | `id` | `hud.minimap` |
|----------|------|---------------|

### Zoom on Enter

| Property | Value |
|----------|-------|
| `duration` | `0.5` |
| `easing` | `ease-out` |
| `repeat` | `false` |
| `intensity` | `{ zoomFrom: 1.0 → 2.0 }` |

Minimap zooms in from overview to detail on opening.

### Fade on UI Toggle

| Property | Value |
|----------|-------|
| `duration` | `0.3` |
| `easing` | `ease-in-out` |
| `repeat` | `false` |
| `intensity` | `{ opacity: 1.0 → 0.0 or 0.0 → 1.0 }` |

Smooth fade when the minimap is toggled on/off.

### Pulse on Objective Marker

| Property | Value |
|----------|-------|
| `duration` | `0.5` |
| `easing` | `ease-out` |
| `repeat` | `true` |
| `intensity` | `{ ringRadius: 1.0 → 2.5, opacity: 0.8 → 0.0 }` |

Expanding ring pulse at the objective marker location.

## Killfeed

| Property | `id` | `hud.killfeed` |
|----------|------|-----------------|

### Slide-In from Right

| Property | Value |
|----------|-------|
| `duration` | `0.3` |
| `easing` | `ease-out` |
| `repeat` | `false` |
| `intensity` | `{ translateX: 200 → 0, opacity: 0 → 1 }` |

Each kill entry slides in from the right edge.

### Fade-Out

| Property | Value |
|----------|-------|
| `duration` | `2.0` |
| `easing` | `ease-in` |
| `repeat` | `false` |
| `intensity` | `{ opacity: 1 → 0 }` |

Entries fade out after 2 s of inactivity.

### Stack for Multiple Kills

| Property | Value |
|----------|-------|
| `duration` | `0.2` |
| `easing` | `cubic-bezier(0.34, 1.56, 0.64, 1)` |
| `repeat` | `false` |
| `intensity` | `{ scale: 0.9 → 1.0 }` |

Consecutive kills in the same time window pop into a stacked counter with a slight bounce.

## Damage Indicator

| Property | `id` | `hud.damage.indicator` |
|----------|------|------------------------|

### Red Flash Edges

| Property | Value |
|----------|-------|
| `duration` | `0.2` |
| `easing` | `ease-out` |
| `repeat` | `false` |
| `intensity` | `{ redOverlay: 0.4 → 0.0 }` |

Red vignette flash on the screen edges.

### Vignette Overlay

| Property | Value |
|----------|-------|
| `duration` | `0.5` |
| `easing` | `ease-in-out` |
| `repeat` | `false` |
| `intensity` | `{ vignetteOpacity: 0.3 → 0.0, vignetteSize: 0.6 → 1.0 }` |

Dark radial vignette that recedes after taking damage.

### Blur Effect

| Property | Value |
|----------|-------|
| `duration` | `0.3` |
| `easing` | `ease-out` |
| `repeat` | `false` |
| `intensity` | `{ blurRadius: 4 → 0 }` |

Temporary screen blur on heavy hits.

## Chat

| Property | `id` | `hud.chat` |
|----------|------|-------------|

### Slide-Up from Bottom

| Property | Value |
|----------|-------|
| `duration` | `0.2` |
| `easing` | `ease-out` |
| `repeat` | `false` |
| `intensity` | `{ translateY: 50 → 0, opacity: 0 → 1 }` |

Chat panel slides up when opened.

### Fade (Auto-Close)

| Property | Value |
|----------|-------|
| `duration` | `3.0` |
| `easing` | `ease-in-out` |
| `repeat` | `false` |
| `intensity` | `{ opacity: 1 → 0 }` |

Chat auto-fades after 3 s of inactivity.

### New Message Highlight

| Property | Value |
|----------|-------|
| `duration` | `0.3` |
| `easing` | `ease-out` |
| `repeat` | `false` |
| `intensity` | `{ backgroundColor: highlightColor(0.3 → 0.0) }` |

New messages get a temporary background highlight.

## Compass

| Property | `id` | `hud.compass` |
|----------|------|---------------|

### Smooth Rotation

| Property | Value |
|----------|-------|
| `duration` | `0.1` |
| `easing` | `ease-in-out` |
| `repeat` | `false` |
| `intensity` | `{ rotation: playerHeading }` |

Compass labels rotate smoothly with player orientation.

### Highlight POI on Approach

| Property | Value |
|----------|-------|
| `duration` | `0.3` |
| `easing` | `ease-out` |
| `repeat` | `false` |
| `intensity` | `{ scale: 1.0 → 1.3, glowIntensity: 0.5 }` |

Points of interest pulse and scale when the player is nearby.

## Objective Marker

| Property | `id` | `hud.objective.marker` |
|----------|------|------------------------|

### Pulse

| Property | Value |
|----------|-------|
| `duration` | `0.5` |
| `easing` | `ease-out` |
| `repeat` | `true` |
| `intensity` | `{ scale: 1.0 → 1.2, opacity: 1.0 → 0.5 cycle }` |

Continuous pulsing ring animation.

### Direction Arrow

| Property | Value |
|----------|-------|
| `duration` | `0.1` |
| `easing` | `ease-in-out` |
| `repeat` | `false` |
| `intensity` | `{ rotation: angleToObject }` |

Smooth rotation toward the objective direction.

### Distance Text

| Property | Value |
|----------|-------|
| `duration` | `0.2` |
| `easing` | `ease-out` |
| `repeat` | `false` |
| `intensity` | `{ textUpdate: previousDistance → currentDistance }` |

Distance value updates with a subtle scale bounce.

## Quest Log

| Property | `id` | `hud.quest.log` |
|----------|------|------------------|

### Slide-In from Right

| Property | Value |
|----------|-------|
| `duration` | `0.3` |
| `easing` | `ease-out` |
| `repeat` | `false` |
| `intensity` | `{ translateX: 300 → 0, opacity: 0 → 1 }` |

Quest log panel slides in from the right edge.

### Mark Complete

| Property | Value |
|----------|-------|
| `duration` | `0.5` |
| `easing` | `cubic-bezier(0.34, 1.56, 0.64, 1)` |
| `repeat` | `false` |
| `intensity` | `{ strikethrough: 0 → 1, colorShift: greenComplete }` |

Completed quests show a strikethrough animation with green colour.

### Fade (Close)

| Property | Value |
|----------|-------|
| `duration` | `0.5` |
| `easing` | `ease-in-out` |
| `repeat` | `false` |
| `intensity` | `{ opacity: 1 → 0, translateX: 0 → 300 }` |

Quest log slides back off-screen on close.

## Menu

| Property | `id` | `hud.menu` |
|----------|------|-------------|

### Fade-In (Entry)

| Property | Value |
|----------|-------|
| `duration` | `0.2` |
| `easing` | `ease-in-out` |
| `repeat` | `false` |
| `intensity` | `{ opacity: 0 → 1 }` |

Menu overlay fades in.

### Highlight Selection (Hover)

| Property | Value |
|----------|-------|
| `duration` | `0.05` |
| `easing` | `ease-out` |
| `repeat` | `false` |
| `intensity` | `{ backgroundColor: highlightColor(0.2), scale: 1.0 → 1.05 }` |

Focused menu item scales and tints.

### Confirm Press

| Property | Value |
|----------|-------|
| `duration` | `0.1` |
| `easing` | `cubic-bezier(0.34, 1.56, 0.64, 1)` |
| `repeat` | `false` |
| `intensity` | `{ scale: 1.0 → 0.95 → 1.0 }` |

Pressing a menu item gives a satisfying press-down bounce.

### Back Gesture (Exit)

| Property | Value |
|----------|-------|
| `duration` | `0.2` |
| `easing` | `ease-in-out` |
| `repeat` | `false` |
| `intensity` | `{ opacity: 1 → 0, scale: 1.0 → 0.95 }` |

Menu fades and slightly shrinks on closing.

## State Transition Table

| HUD Element | State | Trigger | Animation |
|-------------|-------|---------|-----------|
| Health Bar | `stable` | HP ≥ 25 %, no damage | Normal display |
| Health Bar | `damaged` | Damage received | Pulse 3×, 0.5 s |
| Health Bar | `critical` | HP < 25 % | Continuous glow |
| Stamina Bar | `sprinting` | Sprint active | Drain 0.2 s/step |
| Stamina Bar | `walking` | Walk active | Regen 0.5 s/step |
| Stamina Bar | `idle` | No movement | Regen 0.3 s/step |
| Ammo Counter | `firing` | Weapon fire | Scale bounce 0.05 s |
| Ammo Counter | `reloading` | Reload initiated | Progress bar 0.3–0.8 s |
| Ammo Counter | `empty` | Ammo = 0 | Red flash 3×, 0.2 s |
| Crosshair | `moving` | Player velocity > 0 | Expanded state 0.1 s |
| Crosshair | `aiming` | ADS, velocity = 0 | Contracted 0.3 s |
| Crosshair | `hit` | Damage dealt | Flash scale 0.05 s |
| Menu | `open` | Menu opened | Fade-in 0.2 s |
| Menu | `selected` | Hover/scroll | Highlight 0.05 s |
| Menu | `activated` | Confirm button | Press bounce 0.1 s |
| Menu | `closed` | Back/ESC | Fade-out 0.2 s |

## Requirements

- **FR-001**: All HUD animations must have a `duration`, `easing`, and `repeat` property. Rows: `GAME-UI-HUD-R001`, `GAME-UI-HUD-R002`, `GAME-UI-HUD-R003`.
- **FR-002**: Health bar pulses 3× on damage and glows continuously at ≤ 25 % HP. Rows: `GAME-UI-HUD-R004`, `GAME-UI-HUD-R005`.
- **FR-003**: Stamina bar drain rate varies by movement state (sprint / walk / idle). Rows: `GAME-UI-HUD-R006`, `GAME-UI-HUD-R007`, `GAME-UI-HUD-R008`.
- **FR-004**: Ammo counter flashes red when empty. Rows: `GAME-UI-HUD-R009`.
- **FR-005**: Crosshair changes colour based on enemy range and flashes on hit. Rows: `GAME-UI-HUD-R010`, `GAME-UI-HUD-R011`.
- **FR-006**: Minimap zooms on open and pulses at objective markers. Rows: `GAME-UI-HUD-R012`, `GAME-UI-HUD-R013`.
- **FR-007**: Killfeed entries slide in, stack on consecutive kills, and fade out after 2 s. Rows: `GAME-UI-HUD-R014`, `GAME-UI-HUD-R015`, `GAME-UI-HUD-R016`.
- **FR-008**: Damage indicator uses red edge flash, vignette, and blur. Rows: `GAME-UI-HUD-R017`, `GAME-UI-HUD-R018`, `GAME-UI-HUD-R019`.
- **FR-009**: Chat slides up, auto-fades after 3 s, highlights new messages. Rows: `GAME-UI-HUD-R020`, `GAME-UI-HUD-R021`, `GAME-UI-HUD-R022`.
- **FR-010**: Menu animations include entry, selection, confirm, and exit states. Rows: `GAME-UI-HUD-R023`, `GAME-UI-HUD-R024`, `GAME-UI-HUD-R025`, `GAME-UI-HUD-R026`.
