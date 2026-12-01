# CITY-PLANET — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

The planetary layer is a separate render and simulation layer that sits above the city layer. The solar system layout is computed from a seed and stored as `PlanetRecord[]`. Space view is a 2D top-down orbital map rendered on the main thread. Launch/landing sequences are camera animations with visual effects. Terraforming updates planet classification and visual state.

## Technical Context

- **Language/Version**: TypeScript 6.0 (strict) on Node 22
- **Primary Dependencies**: `three` 0.186 (peer); dev: `vitest` 5, `@playwright/test` 1.64
- **Storage**: planet records serialize with the city state (CITY-RUNTIME-R003.1)
- **Testing**: Vitest suites under `tests/engine/planet/`; Playwright suite `e2e/planet.browser.ts`
- **Target Platform**: Evergreen browsers

## Layer Architecture

```
PLANET LAYER (new)
├── Planet Generation (seed → PlanetRecord[])
│   ├── composition.ts:  radius, distance, orbit, temp, atmosphere, composition
│   ├── classification.ts:  Goldilocks, Barren, Toxic, Gas Giant, Ice, Lava, Fringe
│   └── orbits.ts:  closed elliptical orbits from Kepler's laws
├── Space View (2D top-down orbital map)
│   ├── spaceView.ts:  renderOrbitalMap, renderStar, renderPlanet, renderOrbit
│   ├── spaceHover.ts:  planet cursor, tooltip rendering
│   └── spaceCamera.ts:  pan, zoom, planet selection
├── Launch/Landing (camera animations + effects)
│   ├── launch.ts:  launch sequence, interplanetary travel, landing
│   └── spaceEffects.ts:  star-field tunnel, atmospheric streaking, heat shield
├── Terraforming (habitat score → visual changes)
│   ├── terraforming.ts:  habitatScore, terraform actions, class change
│   └── palette.ts:  planet-type palette, habitat-based color shifts
└── Colony Identity (save/load planet records)
    └── planet.ts:  PlanetRecord, home planet, serialization
```

## Space View Render Pipeline

Space view is a separate render layer that can overlay or replace the surface view:

```
renderSpaceView(canvas, planets, homePlanetId, cursor)
├── clear canvas (black / starfield background)
├── render star (bright circle with glow)
├── for each planet:
│   ├── compute position from orbit + sim time
│   ├── render orbit line (ellipse with directional arrow)
│   └── render planet (colored circle, labeled)
├── highlight home planet with city icon
└── render planet cursor ring and tooltip
```

Space view uses the canvas 2D context (not WebGL) for the orbital map overlay. The planet surface continues rendering underneath (hidden by the overlay) or is stopped entirely during space view.

## Launch/Landing Camera Animation

```
launchSequence(planet, destination)
├── Phase 1: Ascent (30s)
│   ├── engine ignition → HUD stage label "Ignition"
│   ├── ascent → HUD "Ascending"
│   ├── atmosphere exit → HUD "Orbit Achieved"
│   └── interplanetary window → HUD "Transit"
├── Phase 2: Transit (proportional to distance)
│   ├── star-field tunnel effect
│   ├── destination planet growing in center
│   └── abort option available
└── Phase 3: Landing (15s)
    ├── atmospheric entry → HUD "Entry"
    ├── braking → HUD "Braking"
    ├── descent → HUD "Descent"
    └── touchdown → switch to surface view
```

## Terraforming Visual Pipeline

```
updatePlanetVisuals(habitatScore: 0..1)
├── atmosphere color: interpolate from planet-type base to green-blue
│   ├── Gas Giant: no change (can't terraform)
│   ├── Lava World: dark red → dark gray → pale blue (if habitat ≥ 0.5)
│   ├── Barren: brown/gray → pale blue → green-blue (if habitat ≥ 0.3)
│   └── Fringe: pink/amber → blue → green (if habitat ≥ 0.2)
├── surface green zones: expand from terraforming outpost markers
│   └── outpost positions are fixed; green expands outward over time
├── sky brightness: interpolate from dark to bright
└── water bodies: appear when habitat ≥ 0.7
```

## File Structure

| File | Purpose |
|---|---|
| `src/engine/planet/generation.ts` | Planet generation from seed: radius, orbit, temp, atmosphere |
| `src/engine/planet/classification.ts` | Planet type classification (Goldilocks, Barren, etc.) |
| `src/engine/planet/orbits.ts` | Orbital computation and position updates |
| `src/engine/planet/planet.ts` | PlanetRecord type, planet record management |
| `src/engine/planet/terraforming.ts` | Terraforming actions, habitat score, class change |
| `src/engine/planet/spaceView.ts` | Space view rendering: star, orbits, planets, cursor |
| `src/engine/planet/spaceHover.ts` | Planet cursor, hover detection, tooltips |
| `src/engine/planet/spaceCamera.ts` | Space view camera: pan, zoom, planet selection |
| `src/engine/planet/launch.ts` | Launch/landing sequence: ascent, transit, entry, landing |
| `src/engine/planet/spaceEffects.ts` | Visual effects: star-field, atmospheric entry |
| `src/engine/planet/palette.ts` | Planet-type palettes, habitat-based color shifts |
| `tests/engine/planet/generation.test.ts` | Planet composition from seed |
| `tests/engine/planet/classification.test.ts` | Planet classification rules |
| `tests/engine/planet/orbits.test.ts` | Orbital computation |
| `tests/engine/planet/planet.test.ts` | PlanetRecord, serialization, home planet |
| `tests/engine/planet/terraforming.test.ts` | Terraforming progress, visual changes, class change |
| `tests/engine/planet/spaceView.test.ts` | Space view rendering, tooltips, panning, zooming |
| `tests/engine/planet/transition.test.ts` | Space-to-surface transition, planet surface rendering |
| `tests/engine/planet/launch.test.ts` | Launch sequence, travel, landing |
| `tests/engine/planet/identity.test.ts` | Colony identity, home planet default |
| `e2e/planet.browser.ts` | Full integration: boot, space view, journey, terraforming |
