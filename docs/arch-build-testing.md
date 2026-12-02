# Build System, CI Pipeline, and Testing at 7 Scales

**Type:** Exploration document
**Status:** Draft — open problems requiring measurement
**Owner:** arbora-city (CITY-ARCH, CITY-KIT, CITY-PERF)
**Cross-repo dependencies:** CITY-CITY, CITY-PLANET, CITY-WORLD, CITY-KIT, CITY-RENDER, CITY-PACKAGE

---

## 0. Scope and intent

This document explores build, CI, and testing problems that the existing specs (CITY-ARCH, CITY-PERF, CITY-KIT, CITY-PACKAGE) do not yet address. The specs define budgets, requirements, and single-pass deliverables. They do not cover:

- Building assets at 7 spatial scales (galaxy → room) with different generation modes per scale.
- CI pipeline infrastructure for multi-GPU, multi-browser, and determinism testing.
- Test taxonomy and counts for per-scale, transition, cross-scale, performance, and visual regression suites.
- Modular assembly validation at build time vs runtime.
- Seed-based determinism verification.
- Upper bounds on what a player can assemble.

Every section ends with open TODOs that require measurement before implementation. Numbers here are **hypotheses**, not measurements.

---

## 1. Build System at 7 Scales

### 1.1 The problem

The game renders at 7 spatial scales (S0–S6), each with different asset requirements:

| Scale | Name | Primary assets | Generation mode (hypothesis) |
|---|---|---|---|
| S0 | Galaxy | Star textures, particle system, galactic map UI overlay | Build-time (fixed catalog) |
| S1 | Solar System | Planet orbits, planet textures, celestial bodies | Hybrid — orbits build-time, textures procedural |
| S2 | Planet Approach | Procedural terrain shaders, atmospheric shaders | Runtime procedural (seed-based) |
| S3 | Planet Surface | Terrain grids, resource data, atmosphere | Runtime procedural (seed-based) |
| S4 | City | Building models, road graphs, character models | Hybrid — models catalog, layout procedural |
| S5 | Interior | Room templates, furniture models | Build-time catalog + runtime assembly |
| S6 | Room Detail | Individual objects, detailed textures | Build-time catalog |

The core challenge: **some assets can be pre-generated at build time, but many cannot.** The spec already knows which data is seeded (planets, solar systems) and which is stored (colony state, player data). This section explores the build implications.

### 1.2 What can be pre-generated at build time?

#### Pre-generatable (yes)

| Asset | Rationale | Scale |
|---|---|---|
| Star catalog (representative sample) | Stars on the galactic map are a UI overlay, not individual navigable objects. A catalog of 10K–100K stars is a static data file. | S0 |
| Solar system layout data | Star positions, orbital parameters, and planet names from seed can be generated once and cached. | S1 |
| Ship/vehicle models | The catalog already lists every vehicle family (`vehicle.*`, `boat.*`, `vehicle.plane-*`, etc.). These are Blender-built GLBs, compressed with meshopt, and shipped in the kit. | S4–S6 |
| Building models | All building families (`building.*`, `tower.*`, `landmark.*`) are pre-built GLBs with LOD levels, baked AO, and meshopt compression. | S4–S5 |
| Interior/room templates | Furniture, room layouts, and decorative objects are in the catalog. | S5–S6 |
| Road graph primitives | Straight, curve, T, cross tiles are catalog families. | S4 |
| Kit style file | Palette, material classes, budgets, grid, and LOD distances. | All |
| Kit catalog JSON | One entry per family with id, file, category, sockets, LOD distances, bounds, triangles, sha256, bytes. | All |

#### NOT pre-generatable (no — must be runtime procedural)

| Asset | Rationale | Scale |
|---|---|---|
| Planet terrain | Each planet is generated from seed on demand. A planet's seed is stored, not the terrain itself. | S2–S3 |
| Planet resources | Determined procedurally from seed + recipe. | S2–S3 |
| Planet atmosphere | Procedural, from seed. | S2–S3 |
| City layout | Derived from served graph (Medulla) + growth rules + seed. Same graph + seed = same layout, but the graph changes per session. | S4 |
| Colony state | Player-driven, persistent state stored separately. | S4 |
| Character placement | Determined by growth rules + graph + seed. | S4 |
| Terrain mesh at surface view | Continuous spherical mesh that adapts resolution based on camera distance. | S2–S3 |
| Solar system 3D planet rendering | Planets rendered as spheres with procedural shaders; textures come from the seed. | S1 |

### 1.3 Build-time vs runtime trade-offs

#### Approach A: Build-time procedural

Generate as much procedural data as possible during the build step:

- Pre-compute star catalog positions, magnitudes, and colors from seed.
- Pre-compute solar system layout (orbital parameters, planet sizes, distances).
- Pre-bake all planet atmosphere/terrain shaders with a representative seed, so the runtime only needs to apply minor perturbations.

**Build time impact:** TODO — measure how long pre-generating 100K stars, 50 solar systems, and 50 planet terrain meshes takes. Hypothesis: 30–120 seconds on a CI runner.

**Asset size impact:** TODO — measure the size of the pre-computed data files. Hypothesis: 5–50 MB per solar system catalog (100K stars × metadata × JSON).

**Runtime impact:** Negligible generation time. The player sees pre-computed results immediately.

**Flexibility trade-off:** The player cannot create a new solar system. All solar systems must exist in the build artifact.

#### Approach B: Runtime procedural (current, for most assets)

Everything is generated at runtime from seed. The player can explore any planet, any solar system, any city layout — as long as the seed and rules are deterministic.

**Build time impact:** Minimal. The build only ships static assets (catalog, kit, style).

**Asset size impact:** Small bundle. No pre-computed procedural data stored on disk.

**Runtime impact:** Generation on demand. A planet terrain takes <500ms to generate from seed (per CITY-ARCH-A-105). A solar system with 50 planets takes <500ms total (per CITY-PLANET-R001.8). But generating 50 planets simultaneously is still a CPU cost.

**Flexibility trade-off:** Maximum. Any seed produces a unique result.

#### Approach C: Hybrid (recommended)

| Asset | Mode | Rationale |
|---|---|---|
| Star catalog | Build-time | Static UI overlay, no runtime cost. |
| Solar system layout | Build-time + cached | The layout for known solar systems can be pre-computed and cached. New solar systems are generated at runtime. |
| Planet terrain/atmosphere/resources | Runtime | Each planet is unique; pre-generating all planets is impossible (infinite seed space). |
| City layout | Runtime (seeded) | The graph is served dynamically; layout is derived from graph + seed. |
| Ship/vehicle/building models | Build-time | Cataloged, static assets already built through kit pipeline. |
| Interior templates | Build-time | Predefined room templates in catalog. |
| Terrain mesh (S2–S3) | Runtime | Continuous mesh generated from terrain data. |
| Colony state | Runtime (persistent) | Player-driven state stored server-side. |

### 1.4 Asset versioning

Every asset pack needs a version number, independent of the npm package version. The kit already has `kitVersion` in provenance (CITY-KIT-R007). We need:

| Version scope | Mechanism | Example |
|---|---|---|
| Kit version | `kit.json` + `assets.lock.json` + provenance in GLBs | `kitVersion: "2026.11.0"` |
| Style version | Hash of `style.json` stored in provenance | `styleSha256: "abc123..."` |
| Seed format version | A version number in the planet/city seed that controls generation rules | `seed.format = 3` |
| Catalog version | Version of `catalog.json` | `catalogVersion: "2026.11.0"` |

**TODO:** [BT-001] Define versioning strategy. Should the kit version bump on every build, or only on style changes? Should the seed format version change when generation rules change?

### 1.5 Asset compression per scale

Different scales have different compression requirements:

| Scale | Geometry type | Compression strategy | Rationale |
|---|---|---|---|
| S0 (Galaxy) | Particle system (no geometry) | No compression needed | Single draw call, full-screen quad |
| S1 (Solar System) | Simple sphere meshes | meshopt quantization | Low triangle count, high instancing |
| S2–S3 (Planet) | Continuous terrain mesh | Draco / meshopt quantization | Large vertex count, streaming |
| S4 (City) | Instanced buildings | meshopt + instancing | Repeated geometry, LOD levels |
| S5 (Interior) | Detailed rooms | meshopt + PBR textures | Moderate triangle count, high detail |
| S6 (Room Detail) | Individual objects | meshopt + PBR textures | Low count, high fidelity |

**TODO:** [BT-002] Measure compression ratios per scale. What is the file size reduction from meshopt quantization at different levels? Does Draco help for planet terrain meshes?

### 1.6 Build system architecture proposal

```
┌─────────────────────────────────────────────────────┐
│  BUILD PIPELINE                                      │
│                                                      │
│  1. Style compilation                                 │
│     → style.json → style.ts (engine reads at runtime)│
│                                                      │
│  2. Kit build (Blender, headless)                     │
│     → GLBs → meshopt → catalog.json → assets.lock.json│
│                                                      │
│  3. Procedural pre-computation                        │
│     → Star catalog (build-time)                       │
│     → Solar system layouts (build-time, cached)       │
│     → Planet generation examples (build-time, for QA) │
│                                                      │
│  4. Engine build (Vite)                               │
│     → dist/engine/* (ESM, three external)             │
│     → dist/source/* (CitySource, operations)          │
│     → dist/embed/* (bundled embed)                    │
│                                                      │
│  5. Integration                                       │
│     → scenarios/ (bundled scenarios)                  │
│     → mapping/coverage.json                           │
│     → dist/kit.json (release manifest)                │
│                                                      │
│  6. Release                                           │
│     → npm publish (provenance)                        │
│     → GitHub release (kit tarball + lock)             │
└─────────────────────────────────────────────────────┘
```

---

## 2. CI/CD Pipeline for 7 Scales

### 2.1 The problem

The existing CI (CITY-PACKAGE-R001.6, `.github/workflows/ci.yml`) runs:
- `typecheck`
- `lint` (network-free, no-connector-name rules)
- `test` (Vitest unit + integration)
- `build` (Vite builds)
- `e2e` (Playwright browser tests)
- `kit` (Blender kit build + validate)

This does not cover multi-GPU testing, determinism verification, or scale-specific performance budgets. The specs define budgets for reference (RTX 3060) and low-tier (integrated graphics) devices, but CI does not yet test against both.

### 2.2 Multi-browser testing

#### Current state

Playwright is configured with `webgpu` and `webgl2` projects (per CITY-RENDER-R001.4). The e2e suites run against Chromium with software WebGL.

#### What's missing

| Browser | Engine | CI status |
|---|---|---|
| Chrome (Chromium) | V8 / Blink | ✅ CI passes |
| Firefox | Gecko | TODO — CI gap |
| Safari (WebKit) | WebKit | TODO — CI gap (Mac-only runner) |

#### Proposed solution

Run Playwright tests against all three engines in CI:

```yaml
# .github/workflows/ci.yml (proposed addition)
jobs:
  e2e-browser-compat:
    strategy:
      matrix:
        browser: [chromium, firefox, webkit]
        renderer: [webgl2, webgpu]  # webgpu only for chromium
    runs-on: ubuntu-latest  # webkit needs macOS
    steps:
      - run: npx playwright test --project=${{ matrix.browser }}
```

**TODO:** [CI-001] Measure how many e2e tests fail per browser/renderer combination. How many are known platform differences vs. actual bugs?

### 2.3 Multi-GPU testing

#### Current state

The CI does not test against different GPUs. Performance budgets are measured in e2e tests, but the test runner uses a single CI GPU (if any).

#### What's missing

| GPU type | CI status | Why it matters |
|---|---|---|
| RTX 3060 (reference) | TODO — CI gap | Performance budgets are defined against this |
| Intel UHD 630 (low-tier) | TODO — CI gap | Budget floor for integrated graphics |
| Mobile/low-power GPU | TODO — CI gap | Not in v1 scope, but future-proofing |
| Software renderer | ✅ (Playwright software adapter) | For determinism testing |

#### Proposed solution

Run performance tests on GPU runners. GitHub Actions has `windows-2022` runners with GPUs available (self-hosted or Microsoft-hosted). Alternatively, use a cloud GPU service (e.g., RunPod, Lambda Labs) and run tests via SSH.

```yaml
jobs:
  e2e-gpu-reference:
    runs-on: self-hosted  # RTX 3060
    steps:
      - run: pnpm run test:e2e -- --grep="perf"

  e2e-gpu-low-tier:
    runs-on: self-hosted  # Intel integrated
    steps:
      - run: pnpm run test:e2e -- --grep="perf" --quality=low

  e2e-gpu-software:
    runs-on: ubuntu-latest
    steps:
      - run: pnpm run test:e2e -- --project=software
```

**TODO:** [CI-002] Determine available GPU runners. What GPU options does the CI provide? Are self-hosted runners available?

### 2.4 Automated regression testing

#### Current state

CITY-KIT-R012 defines golden render comparison. The kit build produces golden renders at each release, and the CI compares new renders against the reference set.

#### What's missing

| Type | Current | Gap |
|---|---|---|
| Kit golden renders | ✅ (per family, per camera) | Only covers kit families, not the full scene |
| Scene golden renders | TODO | Full city scene at each scale |
| Performance regression | TODO | Draw calls, triangles, frame time compared to baseline |
| Memory regression | TODO | GPU memory, JS heap compared to baseline |

#### Proposed solution

Add a "regression gate" to CI that runs on every PR and every merge to `main`:

1. Run the full e2e suite at reference cameras (5 cameras from e2e/cameras.json).
2. Capture frame-level metrics: draw calls, triangles, frame time, GPU memory, JS heap.
3. Compare against the last `main` baseline.
4. Fail if any metric degrades beyond a threshold (e.g., draw calls +5%, frame time +10%).

```typescript
// e2e/regression.browser.ts (proposed)
import { expect, test } from '@playwright/test';
import { compareMetrics } from './support/regression.ts';

test('performance regression check', async ({ page }) => {
  const metrics = await runBenchmark(page);
  const baseline = await fetchBaseline();
  const diff = compareMetrics(metrics, baseline);

  for (const [key, value] of Object.entries(diff)) {
    if (value.degradation > 0.10) {  // >10% degradation
      expect(value).toBeWithinBudget(baseline.budget[key]);
    }
  }
});
```

**TODO:** [CI-003] Define regression thresholds. What percentage of degradation is acceptable per metric? How do we handle expected variations (e.g., driver updates)?

### 2.5 CI infrastructure requirements

| Requirement | Estimate | Notes |
|---|---|---|
| CI runner for e2e (no GPU) | Standard | Already exists (Ubuntu) |
| CI runner for GPU perf tests | Self-hosted or cloud | RTX 3060 equivalent |
| CI runner for multi-browser | Standard | Playwright installs browser binaries |
| Golden render capture | Cloud VM with GPU | 5 cameras × 7 scales = 35 renders |
| Kit build | Self-hosted (Blender) | Pinned Blender version |
| Determinism test | Standard | No GPU needed, runs simulation twice and compares |

**TODO:** [CI-004] Estimate monthly cloud GPU cost. What is the cost of running GPU tests on every PR? On every push?

---

## 3. Testing at 7 Scales

### 3.1 The problem

Testing a game at 7 scales means testing more than just individual systems. We need:

- **Per-scale tests:** Each scale's rendering, simulation, and interaction.
- **Transition tests:** Each scale transition (S0→S1, S1→S2, ..., S5→S6).
- **Cross-scale tests:** Systems that span multiple scales (e.g., character walking from room to city to planet to space).
- **Performance tests:** Frame time, memory, draw calls at each scale.
- **Visual tests:** Golden renders at each scale.

### 3.2 Test taxonomy

#### A. Per-scale test suites

| Scale | Test categories | Estimated test count | Estimated runtime |
|---|---|---|---|
| S0 (Galaxy) | Star rendering, galactic map, particle system, zoom to solar system | TODO | TODO |
| S1 (Solar System) | Planet rendering, orbital mechanics, solar system camera, zoom to planet | TODO | TODO |
| S2 (Planet Approach) | Procedural terrain shader, atmospheric shader, distance-based LOD, zoom to surface | TODO | TODO |
| S3 (Planet Surface) | Terrain grid, resource display, colony display, surface navigation | TODO | TODO |
| S4 (City) | Building rendering, instancing, LOD, traffic, character behavior, road graph | TODO | TODO |
| S5 (Interior) | Room rendering, furniture placement, interior navigation, clock | TODO | TODO |
| S6 (Room Detail) | Object rendering, close-up details, interaction, picking | TODO | TODO |

#### B. Transition test suites

| Transition | What to test | Estimated test count |
|---|---|---|
| S0→S1 (Galaxy→Solar) | Zoom animation, camera handoff, coordinate conversion, particle-to-mesh transition | TODO |
| S1→S2 (Solar→Planet) | Zoom animation, planet appearance, orbital-to-planet coordinate conversion | TODO |
| S2→S3 (Planet→Surface) | Zoom animation, terrain resolution increase, coordinate system change | TODO |
| S3→S4 (Surface→City) | Zoom animation, building detail appearance, character handoff | TODO |
| S4→S5 (City→Interior) | Zoom animation, room template instantiation, camera handoff | TODO |
| S5→S6 (Interior→Room) | Zoom animation, object detail appearance, picking handoff | TODO |

**Total transitions:** 6 (S0→S1 through S5→S6)

#### C. Cross-scale test suites

| Cross-scale scenario | What to test | Estimated test count |
|---|---|---|
| Full zoom chain (S0→S6) | Camera can navigate from galaxy to room and back | TODO |
| Character cross-scale | Character exists at S4, enters S5, stands at S6, leaves back to S4 | TODO |
| State persistence across zoom | Player state, clock, selection preserved across transitions | TODO |
| Multi-colony navigation | Travel between planets, each planet has a city | TODO |
| Interplanetary travel | Space navigation, warp, arrival at destination planet | TODO |

**TODO:** [TEST-001] Estimate test counts and runtimes for each category. How many tests does the per-scale suite need? How long does a transition test take?

### 3.3 Testing scale transitions

The key challenge is that transitions are **state machine transitions** (CITY-ARCH defines the coordinate conversion process), not just visual effects.

Each transition must verify:
1. **Visual continuity:** No cut or discontinuity in the zoom animation (≤0.8s per frame transition, per CITY-ARCH-A-104).
2. **Coordinate consistency:** World-space position is preserved (CITY-ARCH coordinate system architecture).
3. **State preservation:** Clock, selection, player state, and event log are preserved.
4. **Performance:** No spike in frame time during the transition (transition is seamless).

#### Proposed test pattern

```typescript
// e2e/transition.browser.ts (proposed)
test('S4→S5 transition preserves coordinates and selection', async ({ page }) => {
  // 1. Start at city scale, select a building
  await selectBuilding(page, 'building-id-123');
  const cityPos = await getBuildingWorldPos(page, 'building-id-123');
  
  // 2. Transition to interior (zoom into the building)
  await zoomIntoBuilding(page, 'building-id-123');
  await waitForTransition(page);
  
  // 3. Verify: coordinates converted correctly
  const interiorPos = await getDoorWorldPos(page);
  expect(interiorPos).toBeWithinEpsilon(cityPos, 0.01);
  
  // 4. Verify: selection preserved
  expect(await getSelectedId(page)).toBe('building-id-123');
  
  // 5. Verify: no frame time spike
  const frameTimes = await getFrameTimes(page);
  expect(p95(frameTimes)).toBeLessThan(33.3);  // ≤33.3ms on integrated graphics
  
  // 6. Verify: transition took ≤0.8s per frame
  expect(await getTransitionDuration(page)).toBeLessThan(1.6);  // ≤0.8s total
});
```

### 3.4 Testing cross-scale interactions

The most complex tests are those that verify systems spanning multiple scales. Examples:

1. **Character lifecycle:** A character starts at S4 (city), enters a building (S5), moves to a room (S6), and returns to the city. The test verifies that:
   - The character's simulation state is preserved across transitions.
   - The character's position is consistent across scales.
   - The character's task/behavior state is preserved.

2. **Event propagation:** An event at S4 (e.g., a building fire) is visible at S3 (surface view as a smoke plume), S2 (atmospheric view), S1 (orbital view as a thermal anomaly), and S0 (not visible — too small). The test verifies that:
   - The event is captured at the source scale.
   - The event's visual representation at other scales is correct.
   - The event's state persists across the full zoom chain.

**TODO:** [TEST-002] Determine how many cross-scale scenarios are necessary. What are the minimum viable set of cross-scale tests?

### 3.5 Performance testing at each scale

Each scale has different performance requirements:

| Scale | Target FPS | Budget | Measurement |
|---|---|---|---|
| S0 (Galaxy) | 60fps | ≤16.7ms frame time, ≤1 draw call | Playwright frame sampling |
| S1 (Solar) | 60fps | ≤16.7ms, ≤500 draw calls | Playwright frame sampling |
| S2 (Planet) | 30fps | ≤33.3ms, ≤5K draw calls, ≤15M triangles | Playwright + CDP |
| S3 (Surface) | 30fps | ≤33.3ms, ≤5K draw calls, ≤15M triangles | Playwright + CDP |
| S4 (City) | 60fps | ≤16.7ms, ≤5K draw calls, ≤15M triangles | Playwright + CDP |
| S5 (Interior) | 60fps | ≤16.7ms, ≤500 draw calls, ≤2M triangles | Playwright + CDP |
| S6 (Room) | 60fps | ≤16.7ms, ≤200 draw calls, ≤500K triangles | Playwright + CDP |

**TODO:** [TEST-003] Measure actual frame times at each scale. Are the budgets in CITY-ARCH correct? Do they need adjustment based on measured data?

### 3.6 Visual correctness testing at each scale

Each scale needs a golden render set:

| Scale | Camera count | Image size | Storage per release |
|---|---|---|---|
| S0 (Galaxy) | 3 | 512×512 | TODO |
| S1 (Solar) | 3 | 512×512 | TODO |
| S2 (Planet) | 3 | 512×512 | TODO |
| S3 (Surface) | 3 | 512×512 | TODO |
| S4 (City) | 3 | 512×512 | TODO |
| S5 (Interior) | 3 | 512×512 | TODO |
| S6 (Room) | 3 | 512×512 | TODO |

**Total:** 21 golden renders per release × 3 cameras per scale.

**TODO:** [TEST-004] Determine golden render set. How many cameras per scale are needed? What are the canonical viewpoints?

---

## 4. Visual Regression Testing

### 4.1 The problem

Visual regression tests compare renders from the current build against reference renders (golden renders) from a previous release. The game needs these at 7 scales, and each scale has unique rendering characteristics:

| Scale | Rendering complexity | Key visual elements |
|---|---|---|
| S0 (Galaxy) | Low (particles) | Star colors, nebulae, solar system markers |
| S1 (Solar) | Medium | Planet spheres, orbital paths, sun glow |
| S2 (Planet) | High | Procedural terrain, atmospheric scattering |
| S3 (Surface) | High | Terrain grid, colony buildings, vegetation |
| S4 (City) | High | Building instancing, road graph, traffic, characters |
| S5 (Interior) | Medium | Room templates, furniture, lighting |
| S6 (Room Detail) | Medium | Object models, detailed textures, picking |

### 4.2 Golden render capture

#### Reference render process

1. Mount the city with a fixed seed (e.g., seed 42, per existing e2e practice).
2. Set a fixed camera pose for each scale.
3. Render at fixed resolution (512×512, per CITY-KIT-R012).
4. Hash each PNG (SHA-256).
5. Store hash + PNG in `golden/index.json`.

#### Camera pose management

Each scale needs a set of canonical camera poses:

```json
// kit/golden/cameras.json (proposed extension)
{
  "s0-galaxy": [
    { "id": "galaxy-overview", "fovDeg": 60, "position": [0, 0, 50000], "target": [0, 0, 0] },
    { "id": "galaxy-side", "fovDeg": 45, "position": [30000, 10000, 30000], "target": [0, 0, 0] },
    { "id": "galaxy-zoom-to-solar", "fovDeg": 30, "position": [1.52, 0, 0], "target": [0, 0, 0] }
  ],
  "s1-solar": [ ... ],
  "s2-planet": [ ... ],
  "s3-surface": [ ... ],
  "s4-city": [ ... ],
  "s5-interior": [ ... ],
  "s6-room": [ ... ]
}
```

**TODO:** [VR-001] Define canonical camera poses for each scale. What viewpoints are most representative?

### 4.3 Render comparison strategies

Three strategies exist, each with different trade-offs:

| Strategy | Accuracy | Speed | GPU dependency | Implementation |
|---|---|---|---|---|
| Pixel-by-pixel | Maximum | Slow | High (same GPU + browser) | `pixelmatch` per pixel threshold |
| Structural | Medium | Medium | Medium (same browser) | Compare bounding boxes, colors, positions |
| Perceptual hash | Low | Fast | Low (any GPU + browser) | Generate perceptual hash, compare hash distance |

#### Strategy A: Pixel-by-pixel (CITY-KIT-R012 current)

- Render with software WebGL (deterministic, same on all machines).
- Compare each pixel with a threshold (e.g., 0.5% difference = fail).
- **Pro:** Most accurate.
- **Con:** Requires same browser engine and GPU. Software renderer helps but is slow.

#### Strategy B: Structural comparison

- Instead of comparing pixels, compare the structure: bounding boxes of objects, dominant colors, camera pose.
- **Pro:** Less sensitive to rendering differences (e.g., shader variations between GPUs).
- **Con:** May miss subtle visual regressions.

#### Strategy C: Perceptual hash

- Generate a perceptual hash (pHash, dHash, aHash) of the render.
- Compare hash distances (e.g., Hamming distance < 5 = pass).
- **Pro:** Fast, GPU-independent, browser-independent.
- **Con:** Least accurate. May miss subtle regressions.

### 4.4 Recommended approach: Hybrid

Use pixel-by-pixel comparison for:
- Kit families (CITY-KIT-R012 already does this).
- Reference cameras at each scale (new).

Use structural or perceptual comparison for:
- Transient state (e.g., character position, traffic flow).
- Non-deterministic elements (e.g., particle systems).

**TODO:** [VR-002] Measure the cost of pixel-by-pixel comparison for 21 renders. How long does it take in CI?

### 4.5 Visual regression testing costs

| Item | Cost |
|---|---|
| Golden render capture | TODO — measure render time per camera (software WebGL) |
| Golden render storage | TODO — 21 renders × 512×512 × PNG = TODO MB |
| Comparison per PR | TODO — 21 renders × comparison = TODO seconds |
| New render approval workflow | TODO — process for approving new golden renders |

---

## 5. Performance Benchmarking

### 5.1 The problem

Performance benchmarks measure the game's performance characteristics at each scale. The existing specs define budgets (CITY-ARCH, CITY-PERF) but do not define how to measure them systematically at each scale.

### 5.2 What to measure

| Metric | How to measure | Scale |
|---|---|---|
| Frame time | WebGPU timestamp queries / WebGL2 timer extension (CITY-PERF-R010.3) | All scales |
| GPU memory | `renderer.info.memory.geometries` + `.textures` (CITY-PERF-R010.4) | All scales |
| JS heap | Chrome DevTools Protocol (`runtime.getHeapUsage`) | All scales |
| Draw calls | `renderer.info.render.calls` | All scales |
| Triangle count | `renderer.info.render.triangles` | All scales |
| Texture memory | Chrome DevTools Protocol (`performance.getMetrics` with `memory.usedJSHeapSize`) | All scales |
| Simulation tick time | Custom benchmarking (measure time between tick start and end in the worker) | S2–S5 |
| Generation time | Custom benchmarking (measure time from seed to terrain ready) | S2–S3 |
| Load time | Custom benchmarking (measure time from mount to first frame) | All scales |
| Chunk load time | Custom benchmarking (measure time from chunk request to render) | S4 |

### 5.3 Automated benchmarking

Each benchmark should produce a structured output:

```typescript
interface BenchmarkResult {
  scale: 'S0' | 'S1' | 'S2' | 'S3' | 'S4' | 'S5' | 'S6';
  seed: number;
  quality: 'low' | 'medium' | 'high' | 'auto';
  duration: number;  // seconds
  metrics: {
    frameTime: { p50: number; p95: number; p99: number };  // ms
    drawCalls: { average: number; p95: number };
    triangles: { average: number; peak: number };
    gpuMemory: { average: number; peak: number };  // MB
    jsHeap: { average: number; peak: number };  // MB
    simulationTick: { average: number; p95: number };  // ms (S2-S5 only)
    generationTime: { average: number; p95: number };  // ms (S2-S3 only)
    loadTime: number;  // ms
    chunksLoaded: number;  // S4 only
  };
  budget: {
    frameTimeMs: number;
    drawCalls: number;
    triangles: number;
    gpuMemoryMB: number;
    jsHeapMB: number;
  };
  status: 'pass' | 'fail';
  violations: string[];
}
```

### 5.4 Benchmark infrastructure

| Component | Description |
|---|---|
| Benchmark harness | Script that mounts the city, runs the simulation, captures metrics, and compares against budgets |
| Baseline storage | Store benchmark results per release. Compare current results against the baseline. |
| Regression gate | Fail CI if any metric degrades beyond the threshold (see CI-003) |

### 5.5 Benchmark runtime estimates

| Benchmark | Estimate | Notes |
|---|---|---|
| S0 (Galaxy) soak | TODO | 5 minutes steady state |
| S1 (Solar) soak | TODO | 5 minutes steady state |
| S2 (Planet) generation + soak | TODO | Generate planet, soak 5 minutes |
| S3 (Surface) soak | TODO | 5 minutes steady state |
| S4 (City) soak | TODO | 5 minutes steady state, with traffic and characters |
| S5 (Interior) soak | TODO | 5 minutes steady state |
| S6 (Room) soak | TODO | 5 minutes steady state |
| Chunk churn (S4) | TODO | 50 chunk loads/unloads |
| Transition soak (S0→S6) | TODO | Navigate through all 7 scales |

**Total estimated benchmark runtime:** TODO — could be 40–60 minutes for a full suite.

---

## 6. The Modular Assembly System at Build Time

### 6.1 The problem

The game has a modular assembly system (LEGO-style) using sockets (CITY-KIT-R002). The same socket system that lets buildings stack (mid section sockets, see CITY-KIT-R014.5) can also be used for ships, rooms, and potentially other constructs. The question is: **what can be validated at build time vs. what must be validated at runtime?**

### 6.2 Assembly validation at build time

#### Ships (vehicles + boats)

| Ship type | Build-time validation | Rationale |
|---|---|---|
| Motorcycle | ✅ | Small, simple assembly. Socket connections are well-defined. |
| Car/sedan | ✅ | Pre-built kit families. Assembly rules are static. |
| Ship (small/medium/large) | Partial | The catalog defines valid connections, but the number of possible assemblies is combinatorial. |
| Mothership | Partial | Kilometers wide. Cannot validate every assembly at build time. |

#### Buildings

| Building type | Build-time validation | Rationale |
|---|---|---|
| House (suburb-house) | ✅ | Single-family, predefined. |
| Small commercial | ✅ | Single-family, predefined. |
| Large building (power-plant, hospital) | ✅ | Single-family, predefined. |
| Skyscraper (tower.*) | ✅ | Stackable mid-sections. Sockets define valid connections. |
| Custom building (user edit) | ❌ | User-editable. Cannot validate at build time. |

#### Rooms

| Room type | Build-time validation | Rationale |
|---|---|---|
| Room template | ✅ | Predefined room layout. |
| Custom room (user edit) | ❌ | User-editable. |

### 6.3 What build-time validation means

For cataloged assemblies (ships, buildings, rooms), build-time validation means:

1. **Socket compatibility:** Verify that every socket of a component connects to a compatible socket on a neighbor component. (e.g., `stack_top` on a tower base connects to `stack_bottom` on a mid-section.)
2. **Collision detection:** Verify that no two components overlap in 3D space.
3. **Gravity support:** Verify that every component is supported by a component below it (or the ground).
4. **Bounds check:** Verify that the assembled item fits within the scale's bounds (e.g., a building must fit within a city chunk).
5. **Triangle budget:** Verify that the assembled item does not exceed the triangle budget for its category (CITY-KIT-R004).

#### Example: Skyscraper assembly validation

A skyscraper (`tower.glass-box`) has:
- One base (`tower.glass-box.base`)
- Up to 15 mid-sections (`tower.glass-box.mid`)
- One crown (`tower.glass-box.crown`)

Each mid-section has `stack_top` and `stack_bottom` sockets. The base has `stack_top`. The crown has `stack_bottom`.

Build-time validation:
1. Check that the base's `stack_top` matches the first mid-section's `stack_bottom` (geometric + semantic compatibility).
2. Check that each mid-section's `stack_top` matches the next mid-section's `stack_bottom`.
3. Check that the last mid-section's `stack_top` matches the crown's `stack_bottom`.
4. Check that the total height does not exceed the building category's maximum.
5. Check that the assembled triangle count (sum of all parts) does not exceed the skyscraper budget (6000 LOD0, per CITY-KIT-R004).

### 6.4 Runtime assembly validation

For user-edited assemblies (CITY-WORLD-R032, CITY-WORLD-R040), validation must happen at runtime:

1. **Socket compatibility:** Check on placement. If the user tries to attach incompatible sockets, refuse the placement.
2. **Collision detection:** Check on placement. If the new component overlaps an existing one, refuse the placement.
3. **Gravity support:** Check on placement. If the new component is not supported, refuse the placement (or warn).
4. **Bounds check:** Check on placement. If the assembly exceeds scale bounds, refuse the placement.
5. **Triangle budget:** Check on placement. If the assembly exceeds the budget, refuse the placement or simplify.

### 6.5 Hybrid approach (recommended)

| Assembly type | Build-time | Runtime | Rationale |
|---|---|---|---|
| Catalog ship | ✅ Full | — | Cataloged, static. Validate once at build time. |
| Catalog building | ✅ Full | — | Cataloged, static. Validate once at build time. |
| Catalog room | ✅ Full | — | Cataloged, static. Validate once at build time. |
| Skyscraper (catalog) | ✅ Full | — | Stackable but catalog-defined. |
| User building edit | — | ✅ Full | User-defined. Must validate at runtime. |
| User room edit | — | ✅ Full | User-defined. |
| Player-assembled ship (modular) | Partial | ✅ Full | Player can combine parts in new ways. |

### 6.6 Assembly validation cost

| Validation step | Cost per assembly | Total cost (all catalog assemblies) |
|---|---|---|
| Socket compatibility | TODO ms | TODO ms |
| Collision detection | TODO ms | TODO ms |
| Gravity support | TODO ms | TODO ms |
| Bounds check | TODO ms | TODO ms |
| Triangle budget | TODO ms | TODO ms |
| **Total** | TODO ms | TODO ms |

**TODO:** [ASSEMBLY-001] Measure the cost of build-time validation for all catalog assemblies. How long does it take to validate 200+ families?

---

## 7. Seed Testing

### 7.1 The problem

The game claims determinism: seeded random generation should produce identical results on every run, regardless of the platform, GPU, or browser. This is a critical property for:

- **Reproducible bugs:** If a player reports a bug, developers should be able to reproduce it with the same seed.
- **Golden render comparison:** Visual regression tests require deterministic renders.
- **Multiplayer consistency:** If two players have the same world state, they should see the same thing.
- **Save/load compatibility:** A save file created on one machine should load identically on another.

### 7.2 Determinism scope

| System | Determinism requirement | How to test |
|---|---|---|
| Star catalog | ✅ Must be deterministic | Run twice, compare |
| Solar system layout | ✅ Must be deterministic | Run twice, compare |
| Planet terrain | ✅ Must be deterministic | Run twice, compare |
| Planet resources | ✅ Must be deterministic | Run twice, compare |
| Planet atmosphere | ✅ Must be deterministic | Run twice, compare |
| City layout | ✅ Must be deterministic (from same graph + seed) | Run twice, compare |
| Colony state | ✅ Must be deterministic (from same initial state) | Run twice, compare |
| Rendering (geometry) | ✅ Must be deterministic (same seed + camera + GPU driver) | Run twice, compare golden renders |
| Rendering (particles) | ⚠️ May be non-deterministic (GPU-based noise) | Use perceptual hash comparison |
| Rendering (shaders) | ⚠️ May vary between GPUs | Use software renderer for comparison |

### 7.3 Seed test strategy

#### A. Seed regression testing

On every PR, run the simulation with a fixed set of seeds and compare results:

```typescript
// tests/engine/seededDeterminism.test.ts (proposed)
import { expect, test } from 'vitest';

const SEEDS = [0, 1, 42, 100, 255, 999, 424242, 999999];

for (const seed of SEEDS) {
  test(`deterministic with seed ${seed}`, async () => {
    // Run 1: Generate city
    const city1 = generateCity({ seed });
    
    // Run 2: Generate city with same seed
    const city2 = generateCity({ seed });
    
    // Compare
    expect(city1).toEqual(city2);
  });
}
```

#### B. Cross-GPU determinism testing

Run the same seed on different GPUs and compare:

```
GPU A (RTX 3060): seed 42 → result A
GPU B (Intel UHD 630): seed 42 → result B
Compare(A, B) → identical geometry, possible shader differences
```

**TODO:** [SEED-001] How many seeds should we test? 8 seeds is the minimum. Should we test 100+ seeds for coverage?

#### C. Cross-browser determinism testing

Run the same seed in different browsers and compare:

```
Chrome: seed 42 → render A
Firefox: seed 42 → render B
Safari: seed 42 → render C
Compare(A, B, C) → identical geometry, possible rendering differences
```

**TODO:** [SEED-002] How do we handle browser rendering differences? Should we only compare geometry (not pixel rendering)?

### 7.4 Handling floating-point non-determinism

Different GPUs may produce slightly different floating-point results for the same computation. Strategies:

1. **Fixed-point simulation:** Use fixed-point arithmetic for deterministic results. (Expensive, may not be worth the cost.)
2. **Comparison with tolerance:** Compare results with a tolerance (e.g., 0.001m for position, 0.0001 for color).
3. **Software renderer for comparison:** Use a deterministic software renderer for golden render comparison. (CITY-KIT-R012 already does this.)
4. **Perceptual hash for rendering:** Compare perceptual hashes instead of raw pixels. (Less precise but more tolerant.)

### 7.5 Seed test infrastructure

| Component | Description |
|---|---|
| Seed regression suite | Run fixed seeds on every PR. Compare results against baseline. |
| Cross-GPU determinism suite | Run fixed seeds on different GPUs. Compare results. |
| Cross-browser determinism suite | Run fixed seeds in different browsers. Compare results. |
| Seed archive | Store seed + result pairs for each release. Use for debugging. |

**TODO:** [SEED-003] Estimate the cost of seed testing. How long does it take to run 100 seeds? How many seeds are needed for adequate coverage?

---

## 8. The "Build Everything?" Problem

### 8.1 The problem

The game's modular assembly system lets players assemble things. But there are limits:

- **Performance limits:** A kilometer-wide assembly would exceed the triangle budget and memory budget.
- **Simulation limits:** A planet-scale assembly would require a planet-level simulation, not a building-level one.
- **Scale limits:** Some scales simply cannot render or simulate certain things.

The question is: **what is the upper limit of assembly at each scale?**

### 8.2 Assembly limits per scale

| Scale | Assembly type | Upper limit | Rationale |
|---|---|---|---|
| S0 (Galaxy) | Galactic structures | None — galaxy is generated by the game, not assembled | Galaxy is a UI overlay (S0), not a navigable space |
| S1 (Solar) | Solar structures | None — solar system is generated by the game | Solar system is defined by seed, not player assembly |
| S2–S3 (Planet) | Planetary structures | None — planets are generated, not assembled | Planet is generated from seed, but the player can terraform |
| S4 (City) | Buildings | Up to skyscraper (60 storeys) | Skyscraper mid-sections are stackable via sockets. Beyond that, the triangle budget is exceeded. |
| S4 (City) | Ships | Up to mothership (kilometer-wide) | Mothership is a cataloged assembly. Ship models have LOD levels. |
| S5 (Interior) | Rooms | One room (furnished) | Interior scale is defined as one room or building interior. |
| S6 (Room Detail) | Objects | One object (e.g., a bookshelf) | Room detail scale is for individual objects. |

### 8.3 What CANNOT be assembled

| Thing | Can player assemble? | Rationale |
|---|---|---|
| Dyson sphere | No | Would require S0-scale rendering and simulation. Not feasible. |
| Ringworld | No | Same as Dyson sphere. |
| Moon | No (procedurally generated) | Moon generation is procedural from seed. The player can place structures on a moon's surface (S3), but not assemble the moon itself. |
| Star | No | Stars are generated by the game (S0 catalog). |
| Galaxy | No | Galaxy is generated by the game (S0 catalog). |
| Planet | No (procedurally generated) | Planets are generated from seed. The player can place cities, buildings, and structures on a planet's surface. |
| Solar system | No (procedurally generated) | Solar systems are generated from seed. |

### 8.4 Assembly limit enforcement

Enforcement strategy per scale:

| Scale | Enforcement mechanism |
|---|---|
| S0–S1 | No assembly — these scales are read-only (navigation only). |
| S2–S3 | No assembly at planet scale. Player can terraform (change atmosphere, temperature) but cannot assemble planetary structures. |
| S4 | Build-time validation for catalog assemblies. Runtime validation for user edits. Budget checks (triangle count, socket compatibility). |
| S5 | Build-time validation for catalog rooms. Runtime validation for user edits. |
| S6 | No assembly — this scale is for viewing individual objects. |

### 8.5 Workarounds for "big" assemblies

If a player wants something bigger than the assembly limit, the game could provide workarounds:

| Requested assembly | Workaround |
|---|---|
| "I want a Dyson sphere" | Place a "Dyson sphere model" (a static visual) on a large planet's surface. It's a building, not a real Dyson sphere. |
| "I want a ringworld" | Place a "ringworld habitat" (a large building cluster) on a planet. It's a collection of buildings, not a real ringworld. |
| "I want a bigger ship" | Create a "mothership-class" ship (the largest cataloged ship). Or, create a planet with the same visual as a ship (a "ship planet" — see CITY-ARCH-A-202). |
| "I want a moon" | Place a moon-sized building (a large planetoid with structures on its surface). |

**TODO:** [LIMIT-001] Define the formal assembly limits. What are the hard upper bounds at each scale? What are the "soft" limits (enforced by performance, not by rules)?

### 8.6 Assembly limits cost

| Limit | Cost to enforce | Cost to check at runtime |
|---|---|---|
| Triangle budget | CITY-KIT-R004 already enforces at build time | Runtime: sum triangle counts of all parts |
| Socket compatibility | Build-time for catalog, runtime for user edits | TODO — measure validation cost |
| Gravity support | Build-time for catalog, runtime for user edits | TODO — measure validation cost |
| Bounds check | Build-time for catalog, runtime for user edits | TODO — measure bounding box |
| Scale-appropriate assembly | Hard-coded scale check | O(1) check |

---

## 9. Summary of open questions

### 9.1 Build system

| TODO | Description | Priority |
|---|---|---|
| [BT-001] | Define versioning strategy for assets | High |
| [BT-002] | Measure compression ratios per scale | Medium |
| [BT-003] | Measure build-time procedural generation cost | High |
| [BT-004] | Define build pipeline architecture | High |

### 9.2 CI/CD

| TODO | Description | Priority |
|---|---|---|
| [CI-001] | Measure multi-browser test failure rate | High |
| [CI-002] | Determine available GPU runners | High |
| [CI-003] | Define regression thresholds per metric | High |
| [CI-004] | Estimate monthly cloud GPU cost | Medium |
| [CI-005] | Design golden render capture infrastructure | High |

### 9.3 Testing

| TODO | Description | Priority |
|---|---|---|
| [TEST-001] | Estimate test counts and runtimes per category | High |
| [TEST-002] | Define minimum cross-scale test scenarios | High |
| [TEST-003] | Measure actual frame times at each scale | High |
| [TEST-004] | Define canonical camera poses for golden renders | High |

### 9.4 Visual regression

| TODO | Description | Priority |
|---|---|---|
| [VR-001] | Define canonical camera poses per scale | High |
| [VR-002] | Measure pixel-by-pixel comparison cost | Medium |
| [VR-003] | Define hybrid comparison strategy | High |

### 9.5 Performance benchmarking

| TODO | Description | Priority |
|---|---|---|
| [BENCH-001] | Design benchmark harness and output format | High |
| [BENCH-002] | Measure benchmark runtime per scale | High |
| [BENCH-003] | Design baseline storage and comparison | Medium |

### 9.6 Assembly validation

| TODO | Description | Priority |
|---|---|---|
| [ASSEMBLY-001] | Measure build-time validation cost for all catalog assemblies | High |
| [ASSEMBLY-002] | Define runtime validation cost budget | Medium |

### 9.7 Seed testing

| TODO | Description | Priority |
|---|---|---|
| [SEED-001] | Determine number of seeds for regression testing | High |
| [SEED-002] | Define cross-browser comparison tolerance | Medium |
| [SEED-003] | Estimate seed testing cost | High |

### 9.8 Assembly limits

| TODO | Description | Priority |
|---|---|---|
| [LIMIT-001] | Define formal assembly limits per scale | High |
| [LIMIT-002] | Design workaround system for "big" assemblies | Medium |
| [LIMIT-003] | Define enforcement mechanisms | High |

---

## Appendix A: Dependency map

This document depends on the following specs:

| Spec | Reference in this document |
|---|---|
| CITY-ARCH | Performance budgets, coordinate system, known unsolved problems |
| CITY-PERF | Performance budgets, frame time measurement, GPU timing, memory budgets |
| CITY-KIT | Kit build pipeline, golden renders, family catalogue, sockets, LOD rules |
| CITY-PACKAGE | Build pipeline, CI workflow, package structure |
| CITY-RENDER | Rendering architecture, backend selection, node materials, golden renders |
| CITY-CITY | (aka CITY-WORLD) | City generation, layout, growth rules, simulation |
| CITY-PLANET | (CITY-PLANET-R001.8) | Planet generation from seed |
| CITY-INTERIORS | Interior rendering, room templates |
| CITY-AVATAR | Character modeling, movement, selection |
| CITY-TRAFFIC | Traffic simulation |

## Appendix B: Glossary

| Term | Definition |
|---|---|
| Scale | A spatial level (S0–S6) with its own rendering and simulation characteristics |
| Seed | A number used to deterministically generate procedural content |
| Golden render | A reference render used for visual regression comparison |
| Kit | The asset catalog: Blender-built GLBs, style file, catalog JSON |
| Socket | A named connection point on a kit piece (e.g., `stack_top`, `door`) |
| Assembly | A collection of kit pieces connected via sockets |
| LOD | Level of Detail — geometry simplification based on camera distance |
| meshopt | Meshopt compression — GPU-friendly mesh compression format |
| CI | Continuous Integration — automated testing on every PR |
| Soak test | A test that runs for an extended period to detect memory leaks |
| Regression | A performance or visual change that degrades compared to a baseline |

---

*This document is a living exploration. Revisit and update as measurements are made.*
