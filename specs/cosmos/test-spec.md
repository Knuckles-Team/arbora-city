# Galaxy & Cosmos Test Specification

## Test Architecture

Tests run in two contexts:
1. **Node.js** — deterministic generation, seed reproducibility, IMF distribution, orbital mechanics
2. **Browser (Playwright)** — WebGL rendering, frame rate, draw call count, cinematic smoothness

## Test 1: Galaxy Type Generation (Node.js)

### T1.1: Spiral Galaxy Seed Determinism

**Given** seed = 42, **When** galaxy type is selected, **Then** type = "spiral" (deterministic).
**Then** arm count ∈ [2, 4], pitch angle ∈ [15°, 45°], bar presence = false (for seed 42).
**Given** seed = 42 again, **When** galaxy regenerates, **Then** identical arm count, pitch, bar presence.

```typescript
// Test: galaxy seed → type mapping
it('deterministic spiral galaxy from seed 42', () => {
  const g1 = generateGalaxy(42)
  const g2 = generateGalaxy(42)
  expect(g1.type).toBe('spiral')
  expect(g1).toEqual(g2) // Deep equality
})
```

### T1.2: All 9 Galaxy Types

**Given** seeds [0, 1, 2, 3, 4, 5, 6, 7, 8], **When** galaxies generate, **Then** each produces a different type from the set {spiral, barred-spiral, elliptical, lenticular, double-spiral, four-arm, six-arm, eight-arm, irregular}.

```typescript
it('all 9 galaxy types are reachable from different seeds', () => {
  const types = new Set([0, 1, 2, 3, 4, 5, 6, 7, 8].map(s => generateGalaxy(s).type))
  expect(types.size).toBeGreaterThan(1) // At least 2 distinct types
})
```

### T1.3: Elliptical Galaxy Parameters

**Given** an elliptical galaxy, **When** inspecting parameters, **Then** ellipticity ∈ [0, 0.8] (E0 → E7), core radius > 0, no spiral arm data.

### T1.4: Irregular Galaxy Parameters

**Given** an irregular galaxy, **When** inspecting structure, **Then** arm data = null, clump_count ∈ [3, 15], asymmetry > 0.3.

## Test 2: Star Population (Node.js)

### T2.1: IMF Distribution

**Given** 10000 stars generated from seed, **When** counting by spectral type, **Then** relative frequencies approximate:
- O: < 0.01%, B: ~0.02%, A: ~0.06%, F: ~0.3%, G: ~1.4%, K: ~6.5%, M: ~72%, L: ~16%

### T2.2: Star Count by Galaxy Type

| Galaxy Type | Min Stars | Max Stars |
|---|---|---|
| Spiral | 50000 | 200000 |
| Barred Spiral | 50000 | 200000 |
| Elliptical | 100000 | 200000 |
| Lenticular | 30000 | 100000 |
| Double-Spiral | 50000 | 200000 |
| Four-Arm | 80000 | 200000 |
| Six-Arm | 80000 | 200000 |
| Eight-Arm | 50000 | 150000 |
| Irregular | 20000 | 50000 |

### T2.3: Binary Star Ratio

**Given** 10000 stars, **When** counting binary/multiple systems, **Then** binary + multiple ≥ 10% and ≤ 50%.

### T2.4: Spectral Type Colors

**Given** each spectral type, **When** converting to hex color, **Then** color matches expected range:
- O: #A0A8FF (blue-white), B: #A5C8FF (blue), A: #FFFFFF (white)
- F: #FFFCE0 (yellow-white), G: #FFF0A0 (yellow), K: #FFC882 (orange)
- M: #FF7744 (red), L: #883333 (deep red/IR)

## Test 3: Star System Generation (Node.js)

### T3.1: Planet Count Range

**Given** a star system, **When** counting planets, **Then** count ∈ [0, 30].

### T3.2: Orbital Spacing

**Given** a system with 5+ planets, **When** checking adjacent orbit radii, **Then** Δr ≥ 0.1 AU for all pairs.

### T3.3: Kepler's Third Law

**Given** orbital radius a (AU) and star mass M (M☉), **When** calculating year period T, **Then** T² = a³ / M (within 5% tolerance).

### T3.4: Goldilocks Year Range

**Given** a planet classified as goldilocks, **When** checking orbital period, **Then** year ∈ [100, 900] days.

### T3.5: Planet Type by Distance

| Distance from Star | Planet Type |
|---|---|
| < 0.3 AU | Lava |
| 0.3–0.7 AU | Rocky |
| 0.7–1.5 AU | Ocean (if water) or Desert |
| 1.5–3.0 AU | Barren |
| 3.0–5.0 AU | Ice |
| > 5.0 AU | Gas Giant / Ice Giant |

### T3.6: Moon Count by Planet Type

| Planet Type | Moon Count |
|---|---|
| Rocky | 0–4 |
| Ice | 0–6 |
| Gas Giant | 5–95 |
| Ice Giant | 5–30 |

## Test 4: Ocean Simulation (Node.js + Browser)

### T4.1: Wave Determinism

**Given** seed 42, **When** generating 100 wave frames, **Then** each frame is deterministic (same height field).

### T4.2: Wave Amplitude Range

**Given** a wave simulation at time t, **When** inspecting height field, **Then** all heights ∈ [-1, 1] (normalized).

### T4.3: Caustic Intensity Range

**Given** a caustics render, **When** inspecting intensity texture, **Then** all values ∈ [0, 5] (clamped per shader).

### T4.4: Ocean Coverage Distribution

**Given** 100 planets generated from different seeds, **When** classifying ocean coverage, **Then** distribution approximates:
- 0% (Pangea): 5–10%
- 10–30%: 10–15%
- 30–70%: 25–35%
- 70–90%: 20–30%
- 90–100% (water world): 10–15%

## Test 5: Galaxy Rendering (Browser)

### T5.1: Galaxy Frame Rate

**Given** a galaxy view with 100K stars, **When** rendering continuously, **Then** frame time ≤ 16.67 ms (≥ 60 fps).

### T5.2: Galaxy Draw Calls

**Given** a galaxy view, **When** counting draw calls, **Then** ≤ 500 (including black hole, nebula, lensing).

### T5.3: Star Sprite Batching

**Given** a galaxy with 100K stars, **When** profiling render, **Then** stars use ≤ 1 draw call (single batch).

### T5.4: Black Hole Visibility

**Given** a galaxy view, **When** centering camera on galaxy center, **Then** black hole is visible (not off-screen, not clipped).

### T5.5: Gravitational Lensing

**Given** a camera orbit around black hole, **When** passing near lensing zone, **Then** background stars show distortion (measurable via pixel color change).

## Test 6: Ocean Rendering (Browser)

### T6.1: Ocean Frame Rate

**Given** an ocean planet view at 100m altitude, **When** rendering continuously, **Then** frame time ≤ 16.67 ms (≥ 60 fps).

### T6.2: Ocean Draw Calls

**Given** an ocean render, **When** counting draw calls, **Then** ≤ 100 (wave sim: 2 ping-pong + normal, caustics: 1, surface: 1 + post).

### T6.3: Caustics Visible

**Given** an ocean view with waves, **When** looking at shallow areas, **Then** caustic patterns are visible (non-zero intensity).

### T6.4: Fresnel Angle Correct

**Given** a camera moving from nadir (overhead) to grazing angle, **When** inspecting reflection strength, **Then** reflectance increases as θ → 90° (Schlick formula).

### T6.5: Specular Sun Glint

**Given** sun direction, **When** camera aligns with reflection direction, **Then** specular highlight appears (brightness spike).

### T6.6: Ocean vs Pangea Distinct

**Given** two planets from different seeds (one ocean-heavy, one Pangea), **When** comparing screenshots, **Then** ocean planet shows water shader, Pangea shows only terrain.

## Test 7: Cinematic (Browser)

### T7.1: Five Stages Play

**Given** cinematic start, **When** running full cinematic, **Then** all 5 stages complete (galaxy → system → planet → entry → surface).

### T7.2: Smooth Transitions

**Given** a stage transition, **When** observing cross-fade, **Then** no frame drops ≥ 2 consecutive frames during transition.

### T7.3: Skip at Any Time

**Given** cinematic stage N, **When** player skips, **Then** camera jumps to surface view immediately (no waiting for stage N to finish).

### T7.4: Deterministic Path

**Given** seed 42, cinematic stages [S1, S2, S3, S4, S5], **When** running twice, **Then** each stage's camera position at time t is identical (within 0.1° tolerance).

### T7.5: Cinematic Frame Rate

**Given** full cinematic playing, **When** monitoring frame time, **Then** average frame time ≤ 18 ms (allowing margin for complex scenes).

## Test 8: Terrain Generation (Browser + Node.js)

### T8.1: Continent Shapes Vary

**Given** 3 different seeds, **When** generating continents, **Then** coastlines are visually distinct (no identical shapes).

### T8.2: Biome Colors Map Correctly

**Given** a planet with known latitude/biome data, **When** rendering surface, **Then** biome color matches:
- Tundra (> 60°): white/light grey
- Taiga (50–60°): dark green
- Temperate (30–50°): green
- Subtropical (10–30°): yellow-green
- Tropical (-10–10°): deep green
- Desert (20–35° with low rainfall): brown/orange

### T8.3: Polar Ice Caps

**Given** a terrestrial planet, **When** viewing high latitudes, **Then** ice caps present at latitudes > 60°.

## Test 9: Performance Budgets

### T9.1: Total Draw Call Budget

| Component | Budget |
|---|---|
| Galaxy | ≤ 500 |
| Black hole | ≤ 50 (included) |
| Star system | ≤ 200 |
| Ocean system | ≤ 100 |
| Planet sphere | ≤ 300 |
| Atmospheric entry | ≤ 150 |

### T9.2: Total Frame Time Budget

| View | Budget |
|---|---|
| Galaxy | ≤ 16.67 ms (60 fps) |
| Star system | ≤ 16.67 ms (60 fps) |
| Ocean close | ≤ 16.67 ms (60 fps) |
| Planet sphere | ≤ 16.67 ms (60 fps) |
| Atmospheric entry | ≤ 25 ms (40 fps minimum) |

### T9.3: Memory Budget

| Resource | Budget |
|---|---|
| Galaxy star data | ≤ 50 MB (200K stars × 256 bytes) |
| Wave sim textures | ≤ 4 MB (256×256×2 × RGBA float) |
| Caustics texture | ≤ 4 MB (512×512 × RGBA float) |
| Terrain heightmap | ≤ 4 MB (1024×1024 × float) |

## Test 10: Edge Cases

### T10.1: Empty System (0 planets)

**Given** a star with 0 planets, **When** viewing system, **Then** only the star renders (no orbit lines, no planet models).

### T10.2: Edge-On Galaxy

**Given** an edge-on galaxy view, **When** rendering, **Then** disk appears as thin line, dust lanes visible, central bulge as bright knot.

### T10.3: Extreme Axial Tilt (45°)

**Given** a planet with 45° tilt, **When** observing seasons, **Then** poles receive more direct sunlight than equator at solstice.

### T10.4: Tidally Locked Planet

**Given** a tidally locked planet (< 0.3× HZ inner edge), **When** observing rotation, **Then** one face always points to star (no rotation relative to star).

### T10.5: Retrograde Moon

**Given** a retrograde moon (5% chance), **When** observing orbit direction, **Then** moon moves opposite to planet rotation.

## Test Execution

### Run All Tests
```bash
# Node.js tests
npx vitest run tests/arch-proto/

# Browser tests (need dev server running)
npx playwright test tests/arch-proto-browser/ --config=playwright-arch-proto.config.ts

# Full suite
npx vitest run tests/arch-proto/ && npx playwright test tests/arch-proto-browser/ --config=playwright-arch-proto.config.ts
```

### Run Specific Test Categories
```bash
# Ocean engine tests
npx vitest run tests/arch-proto/ --grep "ocean|wave|caustic"

# Galaxy rendering tests (browser)
npx playwright test tests/arch-proto-browser/ --grep "galaxy|star"

# Ocean rendering tests (browser)
npx playwright test tests/arch-proto-browser/ --grep "ocean|planet"
```

## Visual Verification

Golden renders for each galaxy type (5000×5000 px):
```bash
# Generate golden renders
npx playwright test tests/arch-proto-browser/ --grep "golden|galaxy" --update-snapshots
```

Screenshot validation (from Test 6.6):
```bash
# Take screenshot of ocean planet
# Compare with Pangea planet screenshot
# Verify water shader visible on ocean, terrain visible on Pangea
```
