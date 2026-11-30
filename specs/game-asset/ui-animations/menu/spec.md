# UI-ANIMATIONS-MENU — Menu animation system

Owner: arbora-city.
Cross-repo IDs: `GAME-ASSET-HUD-R001` (HUD assets), `GAME-UI-HUD-R023` (menu HUD animations).
Public provenance: this specification.

## Outcome

Define the menu animation system for Arbora City. Every menu screen has clearly defined entry, exit, and hover states with consistent timing, easing, and stagger patterns. All animations use the same easing reference table defined in the HUD spec.

## Animation Properties

| Property | Type | Description |
|----------|------|-------------|
| `duration` | `number` | Animation length in seconds |
| `easing` | `string` | Easing function |
| `repeat` | `boolean \| number` | Whether it repeats |
| `stagger` | `number` | Delay between child elements (per-item delay) |
| `state` | `string` | `entry`, `exit`, `hover`, `select`, `activate`, `cancel` |

## Main Menu

| Property | Value |
|----------|-------|
| `id` | `menu.main` |
| `screens` | `logo`, `buttons`, `background` |

### Logo Fade-In

| Property | Value |
|----------|-------|
| `duration` | `0.5` |
| `easing` | `ease-in-out` |
| `repeat` | `false` |
| `state` | `entry` |
| `intensity` | `{ opacity: 0 → 1, scale: 0.95 → 1.0 }` |

The Arbora City logo fades in with a slight scale-up on menu entry.

### Button Slide-Up Stagger

| Property | Value |
|----------|-------|
| `duration` | `0.05` |
| `easing` | `ease-out` |
| `repeat` | `false` |
| `stagger` | `0.05` (per button) |
| `state` | `entry` |
| `intensity` | `{ translateY: 20 → 0, opacity: 0 → 1 }` |

Each menu button slides up from below with a 50 ms stagger between items.

| Button Order | Animation Delay | Buttons |
|-------------|-----------------|---------|
| 1st | 0.0 s | Play / Continue |
| 2nd | 0.05 s | Inventory |
| 3rd | 0.10 s | Map |
| 4th | 0.15 s | Character |
| 5th | 0.20 s | Settings |
| 6th | 0.25 s | Quit |

### Selection Highlight (Hover)

| Property | Value |
|----------|-------|
| `duration` | `0.05` |
| `easing` | `ease-out` |
| `repeat` | `false` |
| `state` | `hover` |
| `intensity` | `{ scale: 1.0 → 1.05, backgroundColor: highlightColor(0.2), borderColor: accentColor }` |

The focused button scales slightly and shows a highlight border.

### Selection Change (Scroll)

| Property | Value |
|----------|-------|
| `duration` | `0.05` |
| `easing` | `ease-out` |
| `repeat` | `false` |
| `state` | `select` |
| `intensity` | `{ previousHighlight: 1 → 0, newHighlight: 0 → 1 }` |

Highlight transitions smoothly between buttons.

### Menu Exit

| Property | Value |
|----------|-------|
| `duration` | `0.3` |
| `easing` | `ease-in` |
| `repeat` | `false` |
| `state` | `exit` |
| `intensity` | `{ opacity: 1 → 0, translateY: 0 → -20 }` |

Buttons slide up and fade out in staggered reverse order when the menu closes.

## Pause Menu

| Property | Value |
|----------|-------|
| `id` | `menu.pause` |
| `screens` | `overlay`, `optionList`, `sliders` |

### Overlay Fade-In

| Property | Value |
|----------|-------|
| `duration` | `0.2` |
| `easing` | `ease-in-out` |
| `repeat` | `false` |
| `state` | `entry` |
| `intensity` | `{ opacity: 0 → 0.6, backdropBlur: 0 → 4 }` |

A semi-transparent dark overlay with subtle blur fades in behind the pause menu.

### Option List Slide-Up

| Property | Value |
|----------|-------|
| `duration` | `0.15` |
| `easing` | `ease-out` |
| `stagger` | `0.03` (per option) |
| `state` | `entry` |
| `intensity` | `{ translateY: 30 → 0, opacity: 0 → 1 }` |

Pause menu options slide up in sequence.

### Slider Handle Snap

| Property | Value |
|----------|-------|
| `duration` | `0.1` |
| `easing` | `cubic-bezier(0.34, 1.56, 0.64, 1)` |
| `repeat` | `false` |
| `state` | `select` |
| `intensity` | `{ scale: 1.0 → 1.2 → 1.0 }` |

Slider handles briefly pop on value change.

### Close (ESC / Back)

| Property | Value |
|----------|-------|
| `duration` | `0.2` |
| `easing` | `ease-in` |
| `repeat` | `false` |
| `state` | `exit` |
| `intensity` | `{ opacity: 1 → 0, backdropBlur: 4 → 0 }` |

Pause menu fades out.

## Inventory

| Property | Value |
|----------|-------|
| `id` | `menu.inventory` |
| `screens` | `grid`, `itemHighlight`, `dragVisual` |

### Grid Slide-Up

| Property | Value |
|----------|-------|
| `duration` | `0.2` |
| `easing` | `ease-out` |
| `repeat` | `false` |
| `state` | `entry` |
| `intensity` | `{ translateY: 40 → 0, opacity: 0 → 1 }` |

Inventory grid slides up from below.

### Item Highlight

| Property | Value |
|----------|-------|
| `duration` | `0.05` |
| `easing` | `ease-out` |
| `repeat` | `false` |
| `state` | `hover` |
| `intensity` | `{ borderColor: accentColor, backgroundColor: highlightColor(0.15), scale: 1.0 → 1.03 }` |

Hovered item cell scales slightly and shows an accent border.

### Drag Visual

| Property | Value |
|----------|-------|
| `duration` | `0.0` |
| `easing` | `none` |
| `repeat` | `false` |
| `state` | `hover` |
| `intensity` | `{ opacity: 0.7, scale: 1.1, zIndex: aboveAll }` |

Dragged item shows as a floating visual at the cursor with reduced opacity and slight scale-up. Zero duration — it tracks cursor in real-time.

### Equip Confirmation

| Property | Value |
|----------|-------|
| `duration` | `0.1` |
| `easing` | `cubic-bezier(0.34, 1.56, 0.64, 1)` |
| `repeat` | `false` |
| `state` | `activate` |
| `intensity` | `{ scale: 1.0 → 0.9 → 1.0 }` |

Equipment slot confirms with a quick press bounce.

## Map

| Property | Value |
|----------|-------|
| `id` | `menu.map` |
| `screens` | `mapView`, `markers`, `routes` |

### Map Expand

| Property | Value |
|----------|-------|
| `duration` | `0.3` |
| `easing` | `ease-out` |
| `repeat` | `false` |
| `state` | `entry` |
| `intensity` | `{ scale: 0.5 → 1.0, opacity: 0 → 1 }` |

Map view zooms in from a small preview to full screen on open.

### Location Marker Pulse

| Property | Value |
|----------|-------|
| `duration` | `0.3` |
| `easing` | `ease-out` |
| `repeat` | `true` |
| `state` | `entry` |
| `intensity` | `{ scale: 1.0 → 1.2, opacity: 1.0 → 0.6, cycle: 0.6 }` |

Discovered location markers pulse on the map.

### Route Draw

| Property | Value |
|----------|-------|
| `duration` | `0.2` |
| `easing` | `ease-in-out` |
| `repeat` | `false` |
| `state` | `entry` |
| `intensity` | `{ strokeProgress: 0 → 1, strokeColor: routeColor }` |

Navigation route lines draw along the path.

### Close

| Property | Value |
|----------|-------|
| `duration` | `0.2` |
| `easing` | `ease-in` |
| `repeat` | `false` |
| `state` | `exit` |
| `intensity` | `{ scale: 1.0 → 0.5, opacity: 1 → 0 }` |

Map zooms back out on close.

## Character Screen

| Property | Value |
|----------|-------|
| `id` | `menu.character` |
| `screens` | `model`, `stats`, `equipment` |

### Character Rotate

| Property | Value |
|----------|-------|
| `duration` | `0.5` |
| `easing` | `ease-in-out` |
| `repeat` | `false` |
| `state` | `entry` |
| `intensity` | `{ rotationY: -90 → 0 }` |

Character model fades in with a smooth 3D rotation from left to center.

### Stat Bar Fill

| Property | Value |
|----------|-------|
| `duration` | `0.3` |
| `easing` | `ease-out` |
| `repeat` | `false` |
| `state` | `entry` |
| `intensity` | `{ width: 0 → statValue, color: statBarColor }` |

Each stat bar fills from left to right. Bars fill in sequence (strength → agility → endurance → intellect) with a 0.05 s stagger.

### Equip Slot Highlight

| Property | Value |
|----------|-------|
| `duration` | `0.1` |
| `easing` | `ease-out` |
| `repeat` | `false` |
| `state` | `hover` |
| `intensity` | `{ borderColor: accentColor, glowIntensity: 0.3 }` |

Equipment slots glow when hovered.

### Equip Swap

| Property | Value |
|----------|-------|
| `duration` | `0.2` |
| `easing` | `ease-in-out` |
| `repeat` | `false` |
| `state` | `activate` |
| `intensity` | `{ oldItemScale: 1 → 0, newItemScale: 0 → 1, rotateY: 0 → 180 }` |

Equipped items swap with a flip animation.

### Close

| Property | Value |
|----------|-------|
| `duration` | `0.2` |
| `easing` | `ease-in` |
| `repeat` | `false` |
| `state` | `exit` |
| `intensity` | `{ opacity: 1 → 0, rotateY: 0 → 90 }` |

Character screen slides away with a rotation on close.

## Settings

| Property | Value |
|----------|-------|
| `id` | `menu.settings` |
| `screens` | `parameterList`, `sliders`, `confirmationDialog` |

### Parameter List Fade-In

| Property | Value |
|----------|-------|
| `duration` | `0.2` |
| `easing` | `ease-in-out` |
| `stagger` | `0.02` (per parameter) |
| `state` | `entry` |
| `intensity` | `{ opacity: 0 → 1 }` |

Settings parameters fade in one by one.

### Slider Drag

| Property | Value |
|----------|-------|
| `duration` | `0.0` |
| `easing` | `none` |
| `repeat` | `false` |
| `state` | `hover` |
| `intensity` | `{ realTimePosition: cursorPosition }` |

Slider handles move in real time with the cursor during drag — zero animation delay for responsiveness.

### Confirmation Dialog

| Property | Value |
|----------|-------|
| `duration` | `0.2` |
| `easing` | `ease-out` |
| `repeat` | `false` |
| `state` | `entry` |
| `intensity` | `{ opacity: 0 → 1, scale: 0.9 → 1.0, translateY: 10 → 0 }` |

Confirmation dialog pops up with a slight scale-up.

### Apply Changes

| Property | Value |
|----------|-------|
| `duration` | `0.3` |
| `easing` | `ease-in-out` |
| `repeat` | `false` |
| `state` | `activate` |
| `intensity` | `{ confirmationBar: 0 → 1, color: successColor }` |

A green confirmation bar sweeps across the changed parameter.

### Close

| Property | Value |
|----------|-------|
| `duration` | `0.2` |
| `easing` | `ease-in` |
| `repeat` | `false` |
| `state` | `exit` |
| `intensity` | `{ opacity: 1 → 0, translateY: 0 → -10 }` |

Settings panel slides up and fades out.

## Load / Save

| Property | Value |
|----------|-------|
| `id` | `menu.loadSave` |
| `screens` | `saveSlots`, `thumbnails`, `confirmation` |

### Save Slot Slide-Up

| Property | Value |
|----------|-------|
| `duration` | `0.1` |
| `easing` | `ease-out` |
| `stagger` | `0.05` (per slot) |
| `state` | `entry` |
| `intensity` | `{ translateY: 40 → 0, opacity: 0 → 1 }` |

Save slots slide up in sequence. Up to 9 slots displayed in a 3×3 grid.

### Thumbnail Fade

| Property | Value |
|----------|-------|
| `duration` | `0.3` |
| `easing` | `ease-in-out` |
| `repeat` | `false` |
| `state` | `entry` |
| `intensity` | `{ opacity: 0 → 1 }` |

Save-slot thumbnails fade in after the slot itself has appeared.

### Slot Selection

| Property | Value |
|----------|-------|
| `duration` | `0.05` |
| `easing` | `ease-out` |
| `repeat` | `false` |
| `state` | `hover` |
| `intensity` | `{ borderColor: accentColor, scale: 1.0 → 1.03 }` |

Selected save slot highlights with an accent border.

### Confirmation

| Property | Value |
|----------|-------|
| `duration` | `0.2` |
| `easing` | `ease-out` |
| `repeat` | `false` |
| `state` | `activate` |
| `intensity` | `{ opacity: 0 → 1, scale: 0.95 → 1.0 }` |

Load/confirm dialog appears over the selected slot.

### Close

| Property | Value |
|----------|-------|
| `duration` | `0.2` |
| `easing` | `ease-in` |
| `repeat` | `false` |
| `state` | `exit` |
| `intensity` | `{ opacity: 1 → 0, translateY: 0 → -20 }` |

Load/Save panel slides up and fades out.

## Menu State Summary

| State | Definition | Typical Easing |
|-------|------------|----------------|
| `entry` | Menu screen becoming visible | `ease-out` for slides, `ease-in-out` for fades |
| `exit` | Menu screen becoming hidden | `ease-in` for slides, `ease-in-out` for fades |
| `hover` | Cursor/focus on an element | `ease-out`, instant visual change |
| `select` | Moving selection between items | `ease-out`, 0.05 s max |
| `activate` | Confirming / pressing a button | `cubic-bezier(0.34, 1.56, 0.64, 1)` for bounce |
| `cancel` | Backing out of a sub-menu | `ease-in-out`, 0.2 s |

## Requirements

- **FR-001**: Every menu has clearly defined entry, exit, and hover states. Rows: `GAME-UI-MENU-R001`, `GAME-UI-MENU-R002`, `GAME-UI-MENU-R003`.
- **FR-002**: Main menu buttons slide up with 0.05 s stagger per button. Rows: `GAME-UI-MENU-R004`.
- **FR-003**: Menu selection highlight transitions in 0.05 s. Rows: `GAME-UI-MENU-R005`.
- **FR-004**: Confirmation actions use bounce easing. Rows: `GAME-UI-MENU-R006`.
- **FR-005**: Character screen model rotates in on entry (0.5 s). Rows: `GAME-UI-MENU-R007`.
- **FR-006**: Slider drag uses real-time tracking (0 s animation). Rows: `GAME-UI-MENU-R008`.
- **FR-007**: All menu exit animations use fade with directional slide. Rows: `GAME-UI-MENU-R009`.
- **FR-008**: Load/Save slot animations use staggered slide-up (0.1 s duration, 0.05 s stagger). Rows: `GAME-UI-MENU-R010`, `GAME-UI-MENU-R011`.
