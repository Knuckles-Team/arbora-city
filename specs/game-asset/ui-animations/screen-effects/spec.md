# UI-ANIMATIONS-SCREEN-EFFECTS — Screen-wide visual effects

Owner: arbora-city.
Cross-repo IDs: `GAME-ASSET-VFX-R001` (VFX base), `GAME-ASSET-HUD-R001` (HUD assets).
Public provenance: this specification.

## Outcome

Define screen-wide visual effects that respond to gameplay state. Each effect has a duration, easing, and intensity parameters that scale based on in-game context (health, damage taken, environment, etc.).

## Animation Properties

Every screen effect must declare the following properties:

| Property | Type | Description |
|----------|------|-------------|
| `duration` | `number \| string` | Effect length in seconds; `continuous` for always-on effects |
| `easing` | `string` | Transition easing function |
| `repeat` | `boolean \| number` | `true` for infinite cycle, count, or `false` |
| `intensity` | `object` | Game-state-driven parameters that modulate the effect |

### Default Easing Reference

| Easing | Use Case |
|--------|----------|
| `ease-out` | Impact, damage, sudden change |
| `ease-in-out` | Smooth transitions, ambient effects |
| `linear` | Continuous/always-on effects |
| `cubic-bezier(0.25, 0.1, 0.25, 1)` | Standard transition |
| `cubic-bezier(0.34, 1.56, 0.64, 1)` | Sharp impact, bounce |

## Effect Priority System

Effects are layered by priority to determine visibility when multiple effects are active simultaneously:

| Priority | Level | Overlay Behaviour |
|----------|-------|-------------------|
| P0 | **Critical** | Always shows, blocks lower priorities |
| P1 | **Alert** | Shows over P2+, blends with P3+ |
| P2 | **Warning** | Shows over P3+, blends with P4+ |
| P3 | **Info** | Always shows, blends with all |
| P4 | **Ambient** | Always on, lowest layer |

## Damage Vignette

| Property | Value |
|----------|-------|
| `id` | `screen.damage-vignette` |
| `type` | radial-gradient overlay |
| `duration` | `0.5` |
| `easing` | `ease-in-out` |
| `repeat` | `false` |
| `intensity` | `{ opacity: 0.3 → 0.8 basedOnDamageAmount }` |

A radial gradient overlay darkens the screen edges. Intensity scales 0.3 to 0.8 based on damage magnitude (minor hit = 0.3, heavy hit = 0.8). Fades back to clear over 0.5 s.

## Hit Marker

| Property | Value |
|----------|-------|
| `id` | `screen.hit-marker` |
| `type` | white flash overlay |
| `duration` | `0.1` |
| `easing` | `ease-out` |
| `repeat` | `false` |
| `intensity` | `{ opacity: 0.4 → 0.0, flashSize: 0.15 }` |

A brief white flash at the center of the screen on successful hits. 100 ms, quick fade.

## Screen Shake

| Property | Value |
|----------|-------|
| `id` | `screen.shake` |
| `type` | horizontal + vertical displacement |
| `duration` | `0.2` |
| `easing` | `ease-out` |
| `repeat` | `false` |
| `intensity` | `{ offsetX: ±pixelIntensity, offsetY: ±pixelIntensity, pixelIntensity: damageAmount * 2 }` |

Screen offset in both axes. Displacement scales with damage — a light hit shakes 4 px, a heavy hit shakes 16 px. Decays over 0.2 s.

### Shake Waveform

| Phase | Timing | Amplitude |
|-------|--------|-----------|
| Initial impact | 0 s | 100 % |
| Primary decay | 0.1 s | 40 % |
| Secondary decay | 0.2 s | 0 % |

## Blood Overlay

| Property | Value |
|----------|-------|
| `id` | `screen.blood-overlay` |
| `type` | red radial gradient |
| `duration` | `0.5` |
| `easing` | `ease-in-out` |
| `repeat` | `false` |
| `intensity` | `{ opacity: 0.3 → 0.6 basedOnHealthPercent, coverage: healthPercent / 100 }` |

Red radial gradient intensifies as health drops. At 50 % health, coverage is 50 % with opacity 0.3. At 10 % health, coverage is 100 % with opacity 0.6.

## Night Vision

| Property | Value |
|----------|-------|
| `id` | `screen.night-vision` |
| `type` | green tint overlay |
| `duration` | `continuous` |
| `easing` | `linear` |
| `repeat` | `true` |
| `intensity` | `{ greenTint: 0.55, scanLineIntensity: 0.05, noise: 0.02 }` |

Always-on green tint when night vision is active. Includes subtle scan-line and film-grain noise.

| Property | Value |
|----------|-------|
| `transition-in` | `0.3` |
| `transition-out` | `0.3` |
| `ease` | `ease-in-out` |

## Thermal

| Property | Value |
|----------|-------|
| `id` | `screen.thermal` |
| `type` | false-color palette |
| `duration` | `continuous` |
| `easing` | `linear` |
| `repeat` | `true` |
| `intensity` | `{ palette: thermalMap, heatIntensity: sourceTemperature }` |

Always-on false-color palette when thermal mode is active. Intensity maps heat signatures to colour bands (blue = cold → red = hot → white = extreme).

| Property | Value |
|----------|-------|
| `transition-in` | `0.3` |
| `transition-out` | `0.3` |
| `ease` | `ease-in-out` |

## Underwater

| Property | Value |
|----------|-------|
| `id` | `screen.underwater` |
| `type` | blue tint + bubble particles |
| `duration` | `continuous` |
| `easing` | `linear` |
| `repeat` | `true` |
| `intensity` | `{ blueTint: 0.4, bubbleDensity: depthPercent, causticIntensity: 0.2 }` |

Blue tint overlay with rising bubble particle system. Bubble density increases with depth. Caustic light patterns add subtle shifting highlights.

| Property | Value |
|----------|-------|
| `transition-in` | `0.5` |
| `transition-out` | `0.5` |
| `ease` | `ease-in-out` |

| Depth | Blue Tint | Bubble Density |
|-------|-----------|----------------|
| Surface | 0.2 | Low |
| Mid | 0.4 | Medium |
| Deep | 0.6 | High |

## Frost

| Property | Value |
|----------|-------|
| `id` | `screen.frost` |
| `type` | blue tint + crystal edge particles |
| `duration` | `continuous` |
| `easing` | `linear` |
| `repeat` | `true` |
| `intensity` | `{ blueTint: 0.2 → 0.5, frostCoverage: coldLevel / 100, crystalParticleRate: coldLevel }` |

Crisp blue tint with ice-crystal particles forming at screen edges. Frost coverage grows as the character's cold level increases.

| Property | Value |
|----------|-------|
| `transition-in` | `0.5` |
| `transition-out` | `0.5` |
| `ease` | `ease-in-out` |

## Heat Haze

| Property | Value |
|----------|-------|
| `id` | `screen.heat-haze` |
| `type` | wavy distortion overlay |
| `duration` | `continuous` |
| `easing` | `linear` |
| `repeat` | `true` |
| `intensity` | `{ distortionAmount: temperatureLevel, turbulenceSpeed: 0.5, coverage: desertZoneIntensity }` |

Wavy screen-space distortion simulating heat. Distortion amount and turbulence speed scale with environmental temperature.

| Property | Value |
|----------|-------|
| `transition-in` | `0.5` |
| `transition-out` | `0.5` |
| `ease` | `ease-in-out` |

## Smoke Inhalation

| Property | Value |
|----------|-------|
| `id` | `screen.smoke-inhalation` |
| `type` | gray overlay + blur |
| `duration` | `2.0` |
| `easing` | `ease-in-out` |
| `repeat` | `false` |
| `intensity` | `{ grayOpacity: 0.2 → 0.5, blurRadius: 2 → 6 basedOnSmokeDuration }` |

Gray tint and blur that intensify based on how long the player has been exposed to smoke. Duration 2 s for each incremental buildup step.

## Dizziness

| Property | Value |
|----------|-------|
| `id` | `screen.dizziness` |
| `type` | screen rotation + blur |
| `duration` | `0.5` |
| `easing` | `ease-in-out` |
| `repeat` | `false` |
| `intensity` | `{ rotationAngle: hitForce * 2, blurRadius: hitForce * 3, rotationDecay: 0.5 }` |

Screen subtly rotates and blurs on heavy hits. Angle and blur radius scale with hit force (light hit: 3° / 2 px blur, heavy hit: 10° / 8 px blur). Returns to normal over 0.5 s.

## Death

| Property | Value |
|----------|-------|
| `id` | `screen.death` |
| `type` | fade to black + blood drip overlay |
| `duration` | `1.0` |
| `easing` | `ease-in` |
| `repeat` | `false` |
| `intensity` | `{ fadeOpacity: 0 → 1.0 }` |

Screen fades completely to black over 1 s.

### Blood Drip (Death Sub-Effect)

| Property | Value |
|----------|-------|
| `id` | `screen.death.blood-drip` |
| `type` | blood drip overlay |
| `duration` | `2.0` |
| `easing` | `ease-in` |
| `repeat` | `false` |
| `intensity` | `{ dripProgress: 0 → 1.0, dripCount: 3 + healthPenalty }` |

Blood drip animation plays for 2 s on death, with drip count based on how much health was lost.

## Effect Blending

When multiple effects are active, they blend as follows:

| Active Effects | Blend Mode |
|---------------|------------|
| Vignette + Blood | Composite — vignette is background layer, blood overlay on top |
| Vignette + Dizziness | Composite — vignette stays, dizziness rotation applies on top |
| Night Vision + Blood | Blood tints the green — blood red appears brownish through NV |
| Thermal + Dizziness | Dizziness blur softens thermal edges |
| Any effect + Screen Shake | Screen shake applies to the entire layered output |

## Requirements

- **FR-001**: All screen effects have `duration`, `easing`, and `intensity` parameters. Rows: `GAME-UI-SCREEN-R001`, `GAME-UI-SCREEN-R002`, `GAME-UI-SCREEN-R003`.
- **FR-002**: Damage vignette opacity scales 0.3 → 0.8 based on damage amount. Rows: `GAME-UI-SCREEN-R004`.
- **FR-003**: Hit marker flashes white for 0.1 s on each hit. Rows: `GAME-UI-SCREEN-R005`.
- **FR-004**: Screen shake displacement scales with damage magnitude (4–16 px). Rows: `GAME-UI-SCREEN-R006`.
- **FR-005**: Blood overlay coverage and opacity scale inversely with health percent. Rows: `GAME-UI-SCREEN-R007`, `GAME-UI-SCREEN-R008`.
- **FR-006**: Always-on effects (NV, thermal, underwater, frost, heat haze) have transition-in and transition-out of 0.3–0.5 s. Rows: `GAME-UI-SCREEN-R009`, `GAME-UI-SCREEN-R010`, `GAME-UI-SCREEN-R011`, `GAME-UI-SCREEN-R012`, `GAME-UI-SCREEN-R013`.
- **FR-007**: Death effect fades to black (1 s) then plays blood drip overlay (2 s). Rows: `GAME-UI-SCREEN-R014`, `GAME-UI-SCREEN-R015`.
- **FR-008**: Effects follow a 5-level priority system for proper layering. Rows: `GAME-UI-SCREEN-R016`.
